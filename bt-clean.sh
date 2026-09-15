#!/usr/bin/env bash
#
# 宝塔 Linux 日志一键清理
# 适用于 BT Panel / CentOS / Rocky / AlmaLinux / Debian / Ubuntu
#
# 特点：
#   1. 不备份
#   2. 文件日志支持安全擦除（默认）或 truncate，默认不直接 rm，避免服务仍持有旧文件句柄
#   3. 删除历史轮转/压缩日志
#   4. 自动跳过不存在的目录
#   5. 不删除网站文件、数据库文件、配置文件
#   6. 默认清理宝塔日志相关数据库表（如需保留可设 0 关闭）
#
# 建议以 root 执行
#

set -u
set -o pipefail

SCRIPT_VERSION="2026.08.22-zero-tolerance-audit-02"

# ============================================================
# 基础配置
# ============================================================

BT_ROOT="/www"
WWW_LOGS="/www/wwwlogs"
PANEL_LOGS="/www/server/panel/logs"
PANEL_REQUEST_LOGS="$PANEL_LOGS/request"
PANEL_DB="/www/server/panel/data/default.db"
PANEL_DB_DIRS=(
    "/www/server/panel/data"
    "/www/server/panel/data/db"
)
CRON_LOGS="/www/server/cron"
CLEAN_PANEL_DB_LOGS="${CLEAN_PANEL_DB_LOGS:-1}"
CLEAN_PANEL_DB_DEEP_SCAN="${CLEAN_PANEL_DB_DEEP_SCAN:-0}"
STOP_PANEL_DURING_CLEAN="${STOP_PANEL_DURING_CLEAN:-0}"
KEEP_PANEL_STOPPED="${KEEP_PANEL_STOPPED:-0}"
POST_CHECK="${POST_CHECK:-0}"
VERBOSE="${VERBOSE:-0}"
CLEAN_SSH_LOGS="${CLEAN_SSH_LOGS:-0}"
CLEAN_SYS_AUDIT_LOGS="${CLEAN_SYS_AUDIT_LOGS:-0}"
CLEAN_SENSITIVE_SYSTEM_LOGS="${CLEAN_SENSITIVE_SYSTEM_LOGS:-0}"
CLEAN_HISTORY_FILES="${CLEAN_HISTORY_FILES:-0}"
ENTERPRISE_LOCAL_MODE="${ENTERPRISE_LOCAL_MODE:-0}"
ZERO_TOLERANCE_AUDIT="${ZERO_TOLERANCE_AUDIT:-0}"
FILE_WIPE_MODE="${FILE_WIPE_MODE:-secure}"
CLEAN_ALL_MODE="${CLEAN_ALL_MODE:-0}"
CLEAN_POST_AUDIT="${CLEAN_POST_AUDIT:-0}"
CLEAN_DOCKER_VOLUME_LOGS="${CLEAN_DOCKER_VOLUME_LOGS:-0}"
PANEL_ALT_DBS=(
    "/www/server/panel/data/default.db"
    "/www/server/panel/data/client_info.db"
    "/www/server/panel/data/db/client_info.db"
)
PANEL_DB_FILE_PATTERNS=(
    "*.db"
    "*.sqlite"
    "*.sqlite3"
)
KNOWN_PANEL_LOG_TABLES=(
    "logs"
    "log"
    "login_log"
    "login_logs"
    "op_log"
    "operation_log"
    "operation_logs"
    "request_logs"
    "event_log"
    "event_logs"
    "operate_log"
    "audit_log"
    "audit_logs"
    "security_log"
    "security_logs"
    "access_log"
    "access_logs"
    "session_log"
    "session_logs"
    "task_log"
    "task_logs"
)

TOTAL_FILES=0
SKIPPED_UNSAFE_FILES=0
SQLITE_DB_CHANGED=0
MAX_PANEL_START_ATTEMPTS=5
PANEL_READY_TIMEOUT_SEC=120
PANEL_STOPPED_BY_SCRIPT=0
PANEL_RESTORED=0
SERVICE_GUARD_DIR=""
JOURNAL_CLEAN_BOUNDARY_EPOCH=""

# ============================================================
# 命令行参数（配合 curl | bash 时可直接传参）
#   --stop-panel        清理期间停止宝塔服务（避免立即重写）
#   --keep-panel-stopped 清理结束后保持面板停止（避免立即写入新日志）
#   --keep-db-logs      不清理 default.db 中日志表
#   --clean-db-logs     开启 default.db 日志表清理（默认）
#   --deep-db-scan      扫描全部面板数据库日志表（更彻底）
#   --post-check        清理完成后打印剩余日志表行数（用于核验）
#   --clean-ssh-logs    清理系统 SSH 认证日志（auth/secure/btmp/wtmp 等，默认关闭）
#   --clean-sys-audit             清理系统审计日志（如 /var/log/audit），默认关闭
#   --clean-sensitive-system-logs  一并清理敏感系统日志（含 ssh/audit/主系统日志/journal）
#   --enterprise-local              额外本机企业级清理（日志元空间、/var/tmp、命令历史、更多日志落盘路径）
#   --zero-tolerance-audit          零容忍只读核验 + 服务健康保护（不额外删除业务文件）
#   --all                         企业镜像级清理（基础清理 + SSH/Audit + 敏感系统日志 + 历史记录）
#   --clean-docker-volume-logs     清理 Docker 数据卷中明确识别的应用日志（--all 自动开启）
#   --truncate                    使用 truncate 清空（默认改为安全擦除）
#   --post-audit                  清理后执行剩余核验：非空日志文件、关键系统文件、数据库残留
#   --verbose                     打印清理明细
#   --help                        显示帮助
# ============================================================

while [ $# -gt 0 ]; do
    case "$1" in
        --stop-panel)
            STOP_PANEL_DURING_CLEAN=1
            echo "[WARN] 检测到 --stop-panel：清理期间会暂停宝塔服务，执行期间面板将不可访问。"
            echo "[WARN] 如通过隧道面板访问，建议在维护窗口运行，默认我们会自动尝试恢复服务。"
            ;;
        --keep-panel-stopped)
            KEEP_PANEL_STOPPED=1
            ;;
        --keep-db-logs)
            CLEAN_PANEL_DB_LOGS=0
            ;;
        --clean-db-logs)
            CLEAN_PANEL_DB_LOGS=1
            ;;
        --deep-db-scan)
            CLEAN_PANEL_DB_DEEP_SCAN=1
            ;;
        --clean-ssh-logs)
            CLEAN_SSH_LOGS=1
            ;;
        --clean-sys-audit)
            CLEAN_SYS_AUDIT_LOGS=1
            ;;
        --clean-sensitive-system-logs)
            CLEAN_SENSITIVE_SYSTEM_LOGS=1
            CLEAN_SSH_LOGS=1
            CLEAN_SYS_AUDIT_LOGS=1
            CLEAN_HISTORY_FILES=1
            ;;
        --enterprise-local)
            ENTERPRISE_LOCAL_MODE=1
            CLEAN_PANEL_DB_DEEP_SCAN=1
            CLEAN_SENSITIVE_SYSTEM_LOGS=1
            CLEAN_SSH_LOGS=1
            CLEAN_SYS_AUDIT_LOGS=1
            CLEAN_HISTORY_FILES=1
            CLEAN_POST_AUDIT=1
            POST_CHECK=1
            ;;
        --zero-tolerance-audit)
            ZERO_TOLERANCE_AUDIT=1
            CLEAN_POST_AUDIT=1
            POST_CHECK=1
            ;;
        --all)
            CLEAN_ALL_MODE=1
            ENTERPRISE_LOCAL_MODE=1
            CLEAN_PANEL_DB_DEEP_SCAN=1
            CLEAN_SENSITIVE_SYSTEM_LOGS=1
            CLEAN_SSH_LOGS=1
            CLEAN_SYS_AUDIT_LOGS=1
            CLEAN_HISTORY_FILES=1
            POST_CHECK=1
            CLEAN_POST_AUDIT=1
            ZERO_TOLERANCE_AUDIT=1
            CLEAN_DOCKER_VOLUME_LOGS=1
            ;;
        --clean-docker-volume-logs)
            CLEAN_DOCKER_VOLUME_LOGS=1
            ;;
        --truncate)
            FILE_WIPE_MODE="truncate"
            ;;
        --post-check)
            POST_CHECK=1
            ;;
        --post-audit)
            CLEAN_POST_AUDIT=1
            POST_CHECK=1
            ;;
        --verbose)
            VERBOSE=1
            ;;
        --help|-h)
            echo "Usage: bash bt-clean.sh [--stop-panel] [--keep-panel-stopped] [--clean-db-logs|--keep-db-logs] [--deep-db-scan] [--clean-ssh-logs|--clean-sensitive-system-logs] [--clean-sys-audit] [--enterprise-local] [--zero-tolerance-audit] [--clean-docker-volume-logs] [--all] [--truncate] [--post-check] [--post-audit] [--verbose]"
            echo "       --stop-panel: 清理期间暂停BT面板服务，清完后再启动（推荐交付场景）"
            echo "       默认不传 --stop-panel，推荐用于生产环境，避免短暂 502。"
            echo "       --keep-panel-stopped: 清理后保持BT面板停止"
            echo "       --clean-db-logs: 清理面板常见日志库（默认）"
            echo "       --deep-db-scan: 扫描面板数据库目录，清理更多日志表"
            echo "       --enterprise-local: 启用本机企业级扩展清理（本机系统与服务日志元路径、历史文件、审计核验）"
            echo "       --zero-tolerance-audit: 严格只读残留核验，并对 nginx、Docker、TCP 监听做前后健康保护"
            echo "       --all: 企业镜像级清理（开启 --enterprise-local + 零容忍审计；模糊目标只报告、不删除）"
            echo "       --clean-docker-volume-logs: 安全擦除 Docker 数据卷中明确的日志文件；不删除卷、数据库、配置或其他业务文件"
            echo "       --clean-ssh-logs: 清理系统 SSH 认证日志（auth/secure/btmp/wtmp）"
            echo "       --clean-sys-audit: 清理系统审计日志（/var/log/audit）"
            echo "       --clean-sensitive-system-logs: 一键清空敏感系统日志（ssh/audit/系统日志/journal）"
            echo "       --truncate: 使用 truncate 清空（不做安全擦除，默认是安全擦除）"
            echo "       --post-check: 清理后检查面板日志数据库中残留行数"
            echo "       --post-audit: 清理后执行企业级残留核验（非空文件/关键文件/数据库）"
            echo "       --keep-db-logs: 不清理面板日志数据库表"
            echo "       示例：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --deep-db-scan --post-check --verbose"
            echo "       示例2（镜像级）：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --all --verbose"
            echo "       示例2增强（可追溯清理+强核验）：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --enterprise-local --post-audit --verbose"
            echo "       示例3（镜像级 + 强制核验）：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --all --post-audit --verbose"
            echo "       示例4（仅使用 truncate）：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --truncate --post-check --verbose"
            echo "       示例5（基础清理 + 零容忍只读核验）：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --zero-tolerance-audit --verbose"
            exit 0
            ;;
        *)
            echo "[WARN] 未知参数：$1"
            ;;
    esac
    shift
done

echo
echo "============================================================"
echo " 宝塔日志一键清理"
echo " 版本: $SCRIPT_VERSION"
if [ "$CLEAN_ALL_MODE" = "1" ]; then
    echo " 模式: all（企业镜像级清理）"
    echo " 应用保护: 不停止 nginx、Docker、TCP 服务；只有显式传入 --stop-panel 才暂停宝塔面板"
else
    echo " 模式: base（基础清理）"
fi
echo " 文件清理方式: $FILE_WIPE_MODE"
echo "============================================================"
echo
echo "开始时间：$(date '+%Y-%m-%d %H:%M:%S')"
echo

# ============================================================
# 权限检查
# ============================================================

if [ "$(id -u)" -ne 0 ]; then
    echo "[ERROR] 请使用 root 用户执行。"
    exit 1
fi

# ============================================================
# 宝塔环境检查
# ============================================================

if [ ! -d "/www/server/panel" ]; then
    echo "[WARN] 未检测到标准宝塔目录：/www/server/panel"
    echo "[WARN] 将继续处理系统中存在的日志目录。"
    echo
fi

# ============================================================
# 工具函数
# ============================================================

record_cleaned_path() {

    local file="$1"

    [ -n "$SERVICE_GUARD_DIR" ] || return 0
    [ -d "$SERVICE_GUARD_DIR" ] || return 0
    printf '%s\n' "$file" >> "$SERVICE_GUARD_DIR/cleaned-paths" 2>/dev/null || true
}

truncate_file_plain() {

    local file="$1"
    local real_file="$1"
    local size

    [ -f "$file" ] || return 0
    if [ -L "$file" ]; then
        real_file="$(readlink -f "$file")"
        case "$real_file" in
            /etc/*|/boot/*|/bin/*|/sbin/*|/usr/bin/*|/usr/sbin/*|/www/wwwroot/*|/www/server/panel/data/*|/www/server/nginx/conf/*|/www/server/apache/conf/*|/var/lib/docker/volumes/*|/var/lib/mysql/*)
                echo "  [SAFE-SKIP] 日志符号链接指向受保护路径：$file -> $real_file"
                SKIPPED_UNSAFE_FILES=$((SKIPPED_UNSAFE_FILES + 1))
                return 0
                ;;
        esac
    fi

    [ -f "$real_file" ] || return 0

    size=$(stat -c %s "$real_file" 2>/dev/null || echo 0)

    if [ "$size" -gt 0 ]; then
        if [ "$VERBOSE" = "1" ]; then
            printf "  清空 %-70s %s\n" "$real_file" "$(numfmt --to=iec "$size" 2>/dev/null || echo "${size}B")"
        fi
        truncate -s 0 "$real_file" 2>/dev/null || true
        if [ ! -s "$real_file" ]; then
            record_cleaned_path "$real_file"
            TOTAL_FILES=$((TOTAL_FILES + 1))
        else
            echo "  [WARN] 清空失败：$real_file"
        fi
    else
        record_cleaned_path "$real_file"
    fi
}

truncate_file_secure() {

    local file="$1"
    local real_file="$1"
    local size
    local bs="4194304"
    local blocks
    local allocated_blocks
    local allocated_size

    [ -f "$file" ] || return 0
    if [ -L "$file" ]; then
        real_file="$(readlink -f "$file")"
        case "$real_file" in
            /etc/*|/boot/*|/bin/*|/sbin/*|/usr/bin/*|/usr/sbin/*|/www/wwwroot/*|/www/server/panel/data/*|/www/server/nginx/conf/*|/www/server/apache/conf/*|/var/lib/docker/volumes/*|/var/lib/mysql/*)
                echo "  [SAFE-SKIP] 日志符号链接指向受保护路径：$file -> $real_file"
                SKIPPED_UNSAFE_FILES=$((SKIPPED_UNSAFE_FILES + 1))
                return 0
                ;;
        esac
    fi

    [ -f "$real_file" ] || return 0

    size=$(stat -c %s "$real_file" 2>/dev/null || echo 0)
    allocated_blocks=$(stat -c %b "$real_file" 2>/dev/null || echo 0)
    allocated_size=$((allocated_blocks * 512))

    if [ "$size" -gt 0 ]; then
        if [ "$VERBOSE" = "1" ]; then
            printf "  安全擦除 %-70s %s\n" "$real_file" "$(numfmt --to=iec "$size" 2>/dev/null || echo "${size}B")"
        fi

        # shred 会把大型稀疏文件的空洞全部实体化，可能瞬间写满 VPS 磁盘。
        # 对明显稀疏的 lastlog/pacct 等文件只截断并交给 fstrim，严格审计会报告该降级。
        if [ "$size" -gt $((allocated_size + 67108864)) ]; then
            echo "  [SAFE-SKIP] 检测到大型稀疏日志，避免覆写导致磁盘写满：$real_file"
            : > "$real_file" 2>/dev/null || truncate -s 0 "$real_file" 2>/dev/null || true
            SKIPPED_UNSAFE_FILES=$((SKIPPED_UNSAFE_FILES + 1))
        elif command -v shred >/dev/null 2>&1; then
            shred -n 3 -z -- "$real_file" >/dev/null 2>&1 || true
        else
            blocks=$(( (size + bs - 1) / bs ))
            if command -v dd >/dev/null 2>&1; then
                dd if=/dev/zero of="$real_file" bs="$bs" count="$blocks" conv=fsync >/dev/null 2>&1 || true
            fi
        fi

        : > "$real_file" 2>/dev/null || truncate -s 0 "$real_file" 2>/dev/null || true
        if [ ! -s "$real_file" ]; then
            record_cleaned_path "$real_file"
            TOTAL_FILES=$((TOTAL_FILES + 1))
        else
            echo "  [WARN] 安全擦除失败：$real_file"
        fi
    else
        record_cleaned_path "$real_file"
    fi
}

truncate_file() {

    if [ "$FILE_WIPE_MODE" = "secure" ]; then
        truncate_file_secure "$1"
    else
        truncate_file_plain "$1"
    fi
}

delete_file() {

    local file="$1"

    [ -f "$file" ] || return 0

    if [ -L "$file" ]; then
        # 轮转日志不应是符号链接；仅删除链接本身，绝不跟随到业务文件。
        [ "$VERBOSE" = "1" ] && printf "  删除日志符号链接 %s\n" "$file"
        rm -f -- "$file" 2>/dev/null || true
    elif [ "$FILE_WIPE_MODE" = "secure" ]; then
        [ "$VERBOSE" = "1" ] && printf "  安全擦除并删除 %s\n" "$file"
        if command -v shred >/dev/null 2>&1; then
            shred -n 3 -z -u -- "$file" >/dev/null 2>&1 || {
                truncate_file_secure "$file"
                rm -f -- "$file" 2>/dev/null || true
            }
        else
            truncate_file_secure "$file"
            rm -f -- "$file" 2>/dev/null || true
        fi
    else
        [ "$VERBOSE" = "1" ] && printf "  删除 %s\n" "$file"
        rm -f -- "$file" 2>/dev/null || true
    fi

    if [ ! -e "$file" ] && [ ! -L "$file" ]; then
        record_cleaned_path "$file"
        TOTAL_FILES=$((TOTAL_FILES + 1))
    else
        echo "  [WARN] 删除失败：$file"
    fi
}

toggle_panel_service() {

    local action="$1"
    local ok=1

    if command -v systemctl >/dev/null 2>&1; then
        systemctl "$action" bt >/dev/null 2>&1 && ok=0
        systemctl "$action" btpanel >/dev/null 2>&1 && ok=0
    fi
    if command -v bt >/dev/null 2>&1; then
        bt "$action" >/dev/null 2>&1 && ok=0
    elif command -v service >/dev/null 2>&1; then
        service bt "$action" >/dev/null 2>&1 && ok=0
        service btpanel "$action" >/dev/null 2>&1 && ok=0
    elif [ -x /etc/init.d/bt ]; then
        /etc/init.d/bt "$action" >/dev/null 2>&1 && ok=0
    fi

    return $ok
}

is_panel_process_running() {

    pgrep -af "BT-Panel" >/dev/null 2>&1
    if [ $? -eq 0 ]; then
        return 0
    fi

    pgrep -af "btpanel" >/dev/null 2>&1
    if [ $? -eq 0 ]; then
        return 0
    fi

    pgrep -af "/www/server/panel" >/dev/null 2>&1
    return $?
}

is_panel_listening() {

    local port

    for port in 8888 7800 80 443; do
        if command -v ss >/dev/null 2>&1; then
            if ss -ltnp 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${port}$"; then
                return 0
            fi
        elif command -v netstat >/dev/null 2>&1; then
            if netstat -lnt 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${port}$"; then
                return 0
            fi
        fi
    done

    return 1
}

is_panel_ready() {

    is_panel_process_running
    local process_ok=$?

    if [ "$process_ok" -ne 0 ]; then
        return 1
    fi

    if is_panel_listening; then
        return 0
    fi

    # 某些异常状态可能只保留进程且暂未监听，给出兼容判断
    return 0
}

wait_for_panel_ready() {

    local elapsed=0
    local interval=3

    while [ "$elapsed" -lt "$PANEL_READY_TIMEOUT_SEC" ]; do
        if is_panel_ready; then
            return 0
        fi
        sleep "$interval"
        elapsed=$((elapsed + interval))
    done

    return 1
}

restart_panel_with_recovery() {

    local attempt=1

    echo "  尝试恢复宝塔面板服务..."

    while [ "$attempt" -le "$MAX_PANEL_START_ATTEMPTS" ]; do
        echo "  第 ${attempt}/${MAX_PANEL_START_ATTEMPTS} 次尝试重启"

        case "$attempt" in
            1) toggle_panel_service start || true ;;
            2) command -v bt >/dev/null 2>&1 && bt restart >/dev/null 2>&1 || true ;;
            3) command -v systemctl >/dev/null 2>&1 && systemctl restart bt btpanel >/dev/null 2>&1 || true ;;
            4) command -v service >/dev/null 2>&1 && (service bt restart >/dev/null 2>&1 || service btpanel restart >/dev/null 2>&1) || true ;;
            5) [ -x /etc/init.d/bt ] && /etc/init.d/bt restart >/dev/null 2>&1 || true ;;
        esac

        if wait_for_panel_ready; then
            echo "  面板服务已恢复"
            return 0
        fi

        attempt=$((attempt + 1))
        echo "  未检测到面板服务恢复，等待后继续"
        sleep 2
    done

    return 1
}

capture_service_guard() {

    local service_name
    local runtime_root="/run"

    [ -d "$runtime_root" ] && [ -w "$runtime_root" ] || runtime_root="/tmp"
    SERVICE_GUARD_DIR="$(mktemp -d "${runtime_root}/bt-clean-guard.XXXXXX" 2>/dev/null || true)"
    if [ -z "$SERVICE_GUARD_DIR" ] || [ ! -d "$SERVICE_GUARD_DIR" ]; then
        echo "  [WARN] 无法建立服务保护快照目录；零容忍审计将报告此项。"
        SERVICE_GUARD_DIR=""
        return 1
    fi

    : > "$SERVICE_GUARD_DIR/active-services"
    : > "$SERVICE_GUARD_DIR/cleaned-paths"
    if command -v systemctl >/dev/null 2>&1; then
        for service_name in nginx docker bt btpanel cloudflared frpc gost haproxy; do
            if systemctl is-active --quiet "$service_name" 2>/dev/null; then
                echo "$service_name" >> "$SERVICE_GUARD_DIR/active-services"
            fi
        done
    fi

    if command -v ss >/dev/null 2>&1; then
        ss -H -ltn 2>/dev/null | awk '{print $4}' | sort -u > "$SERVICE_GUARD_DIR/tcp-listeners"
    else
        : > "$SERVICE_GUARD_DIR/tcp-listeners"
    fi

    if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
        docker ps --format '{{.ID}}' 2>/dev/null | sort -u > "$SERVICE_GUARD_DIR/docker-running"
    else
        : > "$SERVICE_GUARD_DIR/docker-running"
    fi

    if is_panel_process_running; then
        echo "running" > "$SERVICE_GUARD_DIR/panel-process"
    else
        : > "$SERVICE_GUARD_DIR/panel-process"
    fi

    echo "  已记录关键服务、TCP 监听端口和运行中容器的基线。"
}

find_nginx_binary() {

    local candidate

    for candidate in /www/server/nginx/sbin/nginx /usr/sbin/nginx /usr/local/sbin/nginx; do
        if [ -x "$candidate" ]; then
            echo "$candidate"
            return 0
        fi
    done
    command -v nginx 2>/dev/null || return 1
}

run_service_guard_audit() {

    local service_name
    local container_id
    local listener
    local nginx_binary
    local exit_code=0
    local current_listeners=""

    echo "服务完整性核验（只读）："

    if [ -z "$SERVICE_GUARD_DIR" ] || [ ! -d "$SERVICE_GUARD_DIR" ]; then
        echo "  [FAIL] 缺少清理前服务基线，无法证明应用状态未变化。"
        return 1
    fi

    if command -v systemctl >/dev/null 2>&1; then
        while IFS= read -r service_name; do
            [ -n "$service_name" ] || continue
            if systemctl is-active --quiet "$service_name" 2>/dev/null; then
                echo "  [OK]   服务仍在运行：$service_name"
            else
                echo "  [FAIL] 清理前运行、清理后未运行：$service_name"
                exit_code=1
            fi
        done < "$SERVICE_GUARD_DIR/active-services"
    fi

    if [ -s "$SERVICE_GUARD_DIR/panel-process" ]; then
        if is_panel_process_running; then
            echo "  [OK]   宝塔面板进程仍在运行"
        else
            echo "  [FAIL] 清理前宝塔面板在运行，清理后进程消失"
            exit_code=1
        fi
    fi

    if nginx_binary="$(find_nginx_binary 2>/dev/null)"; then
        if "$nginx_binary" -t >/dev/null 2>&1; then
            echo "  [OK]   Nginx 配置校验通过"
        else
            echo "  [FAIL] Nginx 配置校验失败（脚本未修改配置）"
            exit_code=1
        fi
    else
        echo "  [SKIP] 未检测到 Nginx 可执行文件"
    fi

    if [ -s "$SERVICE_GUARD_DIR/docker-running" ]; then
        if ! command -v docker >/dev/null 2>&1 || ! docker info >/dev/null 2>&1; then
            echo "  [FAIL] Docker 清理前可用，清理后不可用"
            exit_code=1
        else
            while IFS= read -r container_id; do
                [ -n "$container_id" ] || continue
                if [ "$(docker inspect -f '{{.State.Running}}' "$container_id" 2>/dev/null || echo false)" = "true" ]; then
                    echo "  [OK]   容器仍在运行：$container_id"
                else
                    echo "  [FAIL] 清理前运行、清理后未运行的容器：$container_id"
                    exit_code=1
                fi
            done < "$SERVICE_GUARD_DIR/docker-running"
        fi
    else
        echo "  [OK]   清理前未记录到运行中 Docker 容器"
    fi

    if command -v ss >/dev/null 2>&1; then
        current_listeners="$SERVICE_GUARD_DIR/tcp-listeners-current"
        ss -H -ltn 2>/dev/null | awk '{print $4}' | sort -u > "$current_listeners"
        while IFS= read -r listener; do
            [ -n "$listener" ] || continue
            if grep -Fqx -- "$listener" "$current_listeners"; then
                [ "$VERBOSE" = "1" ] && echo "  [OK]   TCP 仍在监听：$listener"
            else
                echo "  [FAIL] 清理前存在、清理后消失的 TCP 监听：$listener"
                exit_code=1
            fi
        done < "$SERVICE_GUARD_DIR/tcp-listeners"
        [ "$exit_code" -eq 0 ] && echo "  [OK]   清理前 TCP 监听端口均仍存在"
    else
        echo "  [WARN] 缺少 ss，无法核验 TCP 监听端口"
        exit_code=1
    fi

    return $exit_code
}

cleanup_runtime_state() {

    if [ -n "$SERVICE_GUARD_DIR" ] && [ -d "$SERVICE_GUARD_DIR" ]; then
        find "$SERVICE_GUARD_DIR" -mindepth 1 -maxdepth 1 -type f -delete 2>/dev/null || true
        rmdir "$SERVICE_GUARD_DIR" 2>/dev/null || true
    fi
}

on_script_exit() {

    local exit_code="$1"

    trap - EXIT
    if [ "$PANEL_STOPPED_BY_SCRIPT" = "1" ] && [ "$KEEP_PANEL_STOPPED" != "1" ] && [ "$PANEL_RESTORED" != "1" ]; then
        echo
        echo "  [RECOVERY] 检测到脚本退出时面板尚未恢复，正在执行兜底启动..."
        restart_panel_with_recovery || true
    fi
    cleanup_runtime_state
    exit "$exit_code"
}

trap 'on_script_exit $?' EXIT

sqlite3_has_table() {

    local db="$1"
    local table="$2"

    [ -f "$db" ] || return 1
    case "$table" in
        ''|*[!A-Za-z0-9_]*) return 1 ;;
    esac
    sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND name='${table}' LIMIT 1;" 2>/dev/null | grep -qx "$table"
}

sqlite3_collect_panel_dbs() {

    local dir
    local pattern

    for dir in "${PANEL_DB_DIRS[@]}"; do
        [ -d "$dir" ] || continue
        for pattern in "${PANEL_DB_FILE_PATTERNS[@]}"; do
            find "$dir" -type f -name "$pattern" 2>/dev/null
        done
    done | sort -u
}

sqlite3_clean_panel_log_tables() {

    local db="$1"
    local table

    for table in "${KNOWN_PANEL_LOG_TABLES[@]}"; do
        sqlite3_clean_table "$db" "$table"
    done
}

sqlite3_clean_table() {

    local db="$1"
    local table="$2"
    local cnt

    case "$table" in
        ''|*[!A-Za-z0-9_]*)
            echo "  [SAFE-SKIP] SQLite 表名包含非常规字符：$db => $table"
            SKIPPED_UNSAFE_FILES=$((SKIPPED_UNSAFE_FILES + 1))
            return 0
            ;;
    esac

    if sqlite3_has_table "$db" "$table"; then
        cnt=$(sqlite3 "$db" "SELECT COUNT(1) FROM \"$table\";" 2>/dev/null || echo 0)
        if [ "${cnt:-0}" -gt 0 ]; then
            if [ "$VERBOSE" = "1" ]; then
                printf "  清空 SQLite 表 %-50s rows=%s\n" "$table" "$cnt"
            fi
            sqlite3 "$db" "PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON; DELETE FROM \"$table\";" >/dev/null 2>&1 || true
            TOTAL_FILES=$((TOTAL_FILES + 1))
            SQLITE_DB_CHANGED=1
        fi
    fi
}

sqlite3_clean_matching_tables() {

    local db="$1"
    local table

    [ -f "$db" ] || return 0

    while IFS= read -r table; do
        [ -n "$table" ] && sqlite3_clean_table "$db" "$table"
    done < <(sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND (
        lower(name) IN ('log', 'logs') OR
        lower(name) LIKE '%_log' OR
        lower(name) LIKE '%_logs' OR
        lower(name) LIKE 'log_%' OR
        lower(name) LIKE 'logs_%'
    );" 2>/dev/null)
}

sqlite3_clean_matching_tables_deep() {

    local db="$1"
    local table

    [ -f "$db" ] || return 0

    # 深度模式只删除名称明确表达“日志/历史/审计”的表。
    # task/session/token/record 等名称可能是有效配置或状态，绝不按模糊名称删除。
    while IFS= read -r table; do
        [ -n "$table" ] && sqlite3_clean_table "$db" "$table"
    done < <(sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND (
        name LIKE '%trace_log%' OR
        name LIKE '%activity_log%' OR
        name LIKE '%action_log%' OR
        name LIKE '%task_log%' OR
        name LIKE '%session_log%' OR
        name LIKE '%token_log%' OR
        name LIKE '%record_log%'
    );" 2>/dev/null)
}

sqlite3_clean_panel_dbs() {

    local db
    local total=0
    local tmp_db_list="/tmp/.bt_panel_db_candidates.$$"

    if ! command -v sqlite3 >/dev/null 2>&1; then
        echo "  未检测到 sqlite3，跳过数据库清理。"
        return
    fi

    sqlite3_collect_panel_dbs > "$tmp_db_list"

    if [ ! -s "$tmp_db_list" ]; then
        # 兜底处理
        for db in "${PANEL_ALT_DBS[@]}"; do
            [ -f "$db" ] && echo "$db" >> "$tmp_db_list"
        done
    fi

    while IFS= read -r db; do
        [ -f "$db" ] || continue
        SQLITE_DB_CHANGED=0

        sqlite3_clean_panel_log_tables "$db"
        sqlite3_clean_matching_tables "$db"

        if [ "$CLEAN_PANEL_DB_DEEP_SCAN" = "1" ]; then
            sqlite3_clean_matching_tables_deep "$db"
        fi

        if [ "$SQLITE_DB_CHANGED" = "1" ]; then
            sqlite3 "$db" "PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON; VACUUM;" >/dev/null 2>&1 || true
            sqlite3 "$db" "PRAGMA shrink_memory;" >/dev/null 2>&1 || true
        fi

        total=$((total + 1))
    done < "$tmp_db_list"

    rm -f "$tmp_db_list"

    if [ "$total" -gt 0 ] && [ "$VERBOSE" = "1" ]; then
        echo "  已处理 ${total} 个数据库文件。"
    fi
}

format_bytes() {
    numfmt --to=iec "$1" 2>/dev/null || echo "${1}B"
}

check_file_size() {

    local file="$1"
    local size

    if [ ! -f "$file" ]; then
        echo "  [SKIP] $file"
        return 0
    fi

    size=$(stat -c %s "$file" 2>/dev/null || echo 0)
    if [ "$size" -gt 0 ]; then
        echo "  [WARN] $file => $(format_bytes "$size")"
        return 1
    fi
    echo "  [OK]   $file => 0B"
    return 0
}

check_dir_nonzero_files() {

    local label="$1"
    local dir="$2"
    local pattern="${3:-*}"
    local count

    if [ ! -d "$dir" ]; then
        echo "  [SKIP] $label: 目录不存在（$dir）"
        return 0
    fi

    count=$(find "$dir" -type f -name "$pattern" -size +0c 2>/dev/null | wc -l)
    if [ "$count" -gt 0 ]; then
        echo "  [WARN] $label: 非空文件数量 ${count}"
        return 1
    fi

    echo "  [OK]   $label: 非空文件数量 0"
    return 0
}

run_panel_db_audit() {

    local db
    local table
    local cnt
    local has_issue=0

    if ! command -v sqlite3 >/dev/null 2>&1; then
        echo "  [WARN] sqlite3 不存在，跳过数据库核验。"
        return 1
    fi

    local db_list="/tmp/.bt_panel_db_audit.$$"
    sqlite3_collect_panel_dbs > "$db_list"

    if [ ! -s "$db_list" ]; then
        rm -f "$db_list"
        echo "  [OK]   暂无可扫描的 SQLite 数据库。"
        return 0
    fi

    while IFS= read -r db; do
        [ -f "$db" ] || continue

        while IFS= read -r table; do
            [ -z "$table" ] && continue
            case "$table" in ''|*[!A-Za-z0-9_]*) continue ;; esac
            cnt=$(sqlite3 "$db" "SELECT COUNT(1) FROM \"$table\";" 2>/dev/null || echo 0)
            if [ "${cnt:-0}" -gt 0 ]; then
                has_issue=1
                printf "  [WARN] %s => %s: %s\n" "$db" "$table" "$cnt"
            fi
        done < <(sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND (
            lower(name) IN ('log', 'logs') OR
            lower(name) LIKE '%_log' OR
            lower(name) LIKE '%_logs' OR
            lower(name) LIKE 'log_%' OR
            lower(name) LIKE 'logs_%'
        );" 2>/dev/null)
    done < "$db_list"

    rm -f "$db_list"

    if [ "$has_issue" -eq 0 ]; then
        echo "  [OK]   数据库日志表未发现非零残留。"
    else
        return 1
    fi
}

run_panel_db_ambiguous_audit() {

    local db
    local table
    local cnt
    local has_candidate=0
    local db_list="/tmp/.bt_panel_db_ambiguous_audit.$$"

    command -v sqlite3 >/dev/null 2>&1 || return 1
    sqlite3_collect_panel_dbs > "$db_list"

    while IFS= read -r db; do
        [ -f "$db" ] || continue
        while IFS= read -r table; do
            [ -n "$table" ] || continue
            case "$table" in ''|*[!A-Za-z0-9_]*) continue ;; esac
            cnt=$(sqlite3 "$db" "SELECT COUNT(1) FROM \"$table\";" 2>/dev/null || echo 0)
            if [ "${cnt:-0}" -gt 0 ]; then
                has_candidate=1
                printf "  [REVIEW] %s => %s: %s（名称疑似日志，也可能是有效状态/配置，未自动删除）\n" "$db" "$table" "$cnt"
            fi
        done < <(sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND (
            lower(name) LIKE '%history%' OR
            lower(name) LIKE '%login%' OR
            lower(name) LIKE '%operate%' OR
            lower(name) LIKE '%operation%' OR
            lower(name) LIKE '%event%' OR
            lower(name) LIKE '%request%' OR
            lower(name) LIKE '%audit%' OR
            lower(name) LIKE '%task%' OR
            lower(name) LIKE '%session%' OR
            lower(name) LIKE '%token%' OR
            lower(name) LIKE '%trace%' OR
            lower(name) LIKE '%activity%' OR
            lower(name) LIKE '%action%' OR
            lower(name) LIKE '%record%'
        ) AND NOT (
            lower(name) IN ('log', 'logs') OR
            lower(name) LIKE '%_log' OR
            lower(name) LIKE '%_logs' OR
            lower(name) LIKE 'log_%' OR
            lower(name) LIKE 'logs_%'
        );" 2>/dev/null)
    done < "$db_list"

    rm -f -- "$db_list" 2>/dev/null || true
    if [ "$has_candidate" -eq 0 ]; then
        echo "  [PASS] 未发现需要人工分类的非空数据库候选表。"
        return 0
    fi
    return 1
}

run_post_audit() {

    local exit_code=0

    echo
    section "清理后企业级残留审计"

    # --all/--zero-tolerance-audit 使用新版严格审计。避免先运行旧审计，
    # 将清理后由运行中服务新写入的内容重复判成“历史残留”。
    if [ "$ZERO_TOLERANCE_AUDIT" = "1" ]; then
        run_zero_tolerance_audit
        return $?
    fi

    echo "关键文件（清零后）核验："
    for file in \
        "/var/log/auth.log" \
        "/var/log/secure" \
        "/var/log/ssh.log" \
        "/var/log/sshd.log" \
        "/var/log/wtmp" \
        "/var/log/btmp" \
        "/var/log/faillog" \
        "/var/log/lastlog" \
        "/var/log/syslog" \
        "/var/log/messages" \
        "/var/log/daemon.log" \
        "/var/log/kern.log" \
        "/var/log/user.log" \
        "/var/log/cron" \
        "/var/log/cron.log" \
        "/var/log/dmesg" \
        "/var/log/dmesg.old" \
        ; do
            if check_file_size "$file"; then
                :
            else
                exit_code=1
            fi
    done

    if ls /var/log/journal/*/system.journal >/dev/null 2>&1; then
        for file in /var/log/journal/*/system.journal; do
            [ -f "$file" ] || continue
            if check_file_size "$file"; then
                :
            else
                exit_code=1
            fi
        done
    fi

    echo
    echo "关键目录（非空文件）核验："
    for pair in \
        "网站日志:$WWW_LOGS" \
        "面板日志:$PANEL_LOGS" \
        "Nginx日志:/www/server/nginx/logs" \
        "Apache日志:/www/server/apache/logs"; do

        label="${pair%%:*}"
        dir="${pair#*:}"
        if check_dir_nonzero_files "$label" "$dir"; then
            :
        else
            exit_code=1
        fi
    done

    if check_dir_nonzero_files "Docker容器JSON日志" "/var/lib/docker/containers" "*-json.log"; then
        :
    else
        exit_code=1
    fi

    echo
    if run_panel_db_audit; then
        :
    else
        exit_code=1
    fi

    if [ "$exit_code" -ne 0 ]; then
        echo
        echo "审计结论：发现可见残留，建议继续执行 --deep-db-scan --post-audit 或手动排查。"
    else
        echo
        echo "审计结论：当前未发现可见残留（按脚本核验范围）。"
    fi

    if [ "$ENTERPRISE_LOCAL_MODE" = "1" ]; then
        echo
        echo "进入企业本机扩展核验..."
        if run_enterprise_local_audit; then
            :
        else
            exit_code=1
        fi
    fi

    if [ "$ZERO_TOLERANCE_AUDIT" = "1" ]; then
        if run_zero_tolerance_audit; then
            :
        else
            exit_code=1
        fi
    fi

    return $exit_code
}

run_enterprise_local_cleanup() {

    local extra_dir
    local file

    section "[10/10] 企业镜像级本机补充清理（本机日志与元路径）"

    echo "清理临时与临时落盘路径："
    for extra_dir in \
        "/var/spool" \
        "/tmp" \
        "/var/tmp"; do
        [ -d "$extra_dir" ] || continue
        echo "  目录：$extra_dir"
        while IFS= read -r -d '' file; do
            truncate_file "$file"
        done < <(
            find "$extra_dir" \
                -type f \
                -maxdepth 6 \
                \( \
                    -name "*.log" \
                    -o -name "*.log.*" \
                    -o -name "*.log-[0-9]*" \
                    -o -name "*.log.gz" \
                    -o -name "*.log.xz" \
                    -o -name "*.log.zst" \
                \) \
                -size +0c \
                -print0 2>/dev/null
        )
        while IFS= read -r -d '' file; do
            delete_file "$file"
        done < <(
            find "$extra_dir" -maxdepth 6 -type f \
                \( -name "*.log.*" -o -name "*.log-[0-9]*" -o -name "*.log.gz" -o -name "*.log.xz" -o -name "*.log.zst" \) \
                -print0 2>/dev/null
        )
    done

    echo "清理常见服务扩展目录（仅明确日志文件；排除站点、配置、数据库与容器卷）："
    while IFS= read -r -d '' extra_dir; do
        while IFS= read -r -d '' file; do
            truncate_file "$file"
        done < <(
            find "$extra_dir" \
                -type f \
                \( \
                    -name "*.log" \
                    -o -name "*.log.*" \
                    -o -name "*.log-[0-9]*" \
                    -o -name "*.log.gz" \
                    -o -name "*.log.xz" \
                    -o -name "*.log.zst" \
                \) \
                -size +0c \
                -print0 2>/dev/null
        )
        while IFS= read -r -d '' file; do
            delete_file "$file"
        done < <(
            find "$extra_dir" -type f \
                \( -name "*.log.*" -o -name "*.log-[0-9]*" -o -name "*.log.gz" -o -name "*.log.xz" -o -name "*.log.zst" \) \
                -print0 2>/dev/null
        )
    done < <(
        find /usr/local /opt /srv /data /www \
            \( \
                -path "/www/wwwroot" \
                -o -path "/www/wwwroot/*" \
                -o -path "/www/server/data" \
                -o -path "/www/server/data/*" \
                -o -path "/www/server/panel/data" \
                -o -path "/www/server/panel/data/*" \
                -o -path "/www/server/nginx/conf" \
                -o -path "/www/server/nginx/conf/*" \
                -o -path "/www/server/apache/conf" \
                -o -path "/www/server/apache/conf/*" \
            \) -prune -o \
            -type d \
            \( -name "logs" -o -name "log" \) \
            -print0 2>/dev/null
    )

    echo "清理系统历史与审计补充目录："
    for file in \
        "/var/log/anaconda.log" \
        "/var/log/boot.log" \
        "/var/log/dnf.rpm.log" \
        "/var/log/yum.log" \
        "/var/log/dpkg.log" \
        "/var/log/apt/history.log" \
        "/var/log/apt/term.log" \
        "/var/log/alternatives.log"; do
            [ -f "$file" ] && truncate_file "$file"
    done

    echo "清理崩溃转储（不涉及应用配置和 Docker 数据卷）："
    for extra_dir in \
        "/var/lib/systemd/coredump" \
        "/var/lib/apport/coredump" \
        "/var/crash"; do
        [ -d "$extra_dir" ] || continue
        while IFS= read -r -d '' file; do
            delete_file "$file"
        done < <(find "$extra_dir" -xdev -type f -print0 2>/dev/null)
    done

    echo "清理 /var/log 归档类日志文件："
    while IFS= read -r -d '' file; do
        delete_file "$file"
    done < <(
        find /var/log \
            -maxdepth 1 \
            -type f \
            \( \
                -name "yum.log.*" \
                -o -name "yum.log-*" \
                -o -name "dnf.log.*" \
                -o -name "dnf.log-*" \
                -o -name "dnf.rpm.log.*" \
                -o -name "dnf.rpm.log-*" \
                -o -name "syslog.[0-9]*" \
                -o -name "syslog-*" \
                -o -name "maillog.[0-9]*" \
                -o -name "maillog-*" \
                -o -name "messages.[0-9]*" \
                -o -name "messages-*" \
                -o -name "secure.[0-9]*" \
                -o -name "secure-*" \
                -o -name "auth.log.*" \
                -o -name "auth.log-*" \
            \) \
            -print0 2>/dev/null
    )

    echo "清理系统扩展服务日志（firewalld、RHSM、tuned 等）："
    for file in \
        "/var/log/firewalld" \
        "/var/log/tuned/tuned.log" \
        "/var/log/rhsm/rhsm.log" \
        "/var/log/rhsm/rhsmcertd.log"; do
        [ -f "$file" ] && truncate_file "$file"
    done

    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find /var/log -xdev -type f \
            \( -name "*.log" -o -name "*.out" \) \
            -print0 2>/dev/null
    )

    while IFS= read -r -d '' file; do
        delete_file "$file"
    done < <(
        find /var/log -xdev -type f \
            \( \
                -name "cron-[0-9]*" \
                -o -name "firewalld-[0-9]*" \
                -o -name "*.log-[0-9]*" \
                -o -name "*.log.[0-9]*" \
                -o -name "*.log.gz" \
                -o -name "*.log.xz" \
                -o -name "*.log.zst" \
                -o -path "/var/log/rhsm/*.log-[0-9]*" \
                -o -path "/var/log/rhsm/*.log.[0-9]*" \
                -o -path "/var/log/tuned/*.log-[0-9]*" \
                -o -path "/var/log/tuned/*.log.[0-9]*" \
            \) \
            -print0 2>/dev/null
    )

    if [ -d "/www/backup/site_backup_log" ]; then
        echo "清理宝塔网站备份操作日志（不删除站点备份包）："
        while IFS= read -r -d '' file; do
            truncate_file "$file"
        done < <(
            find /www/backup/site_backup_log -xdev -type f \
                \( -name "*.log" -o -name "*.txt" -o -name "*.json" \) \
                -print0 2>/dev/null
        )
        while IFS= read -r -d '' file; do
            delete_file "$file"
        done < <(
            find /www/backup/site_backup_log -xdev -type f \
                \( -name "*.log.*" -o -name "*.log-[0-9]*" -o -name "*.gz" -o -name "*.xz" -o -name "*.zst" \) \
                -print0 2>/dev/null
        )
    fi

    if command -v fstrim >/dev/null 2>&1; then
        echo "尝试回收可用磁盘块（仅支持 TRIM/Discard 的块设备）："
        fstrim -av 2>/dev/null | sed 's/^/  /' || true
    fi
}

run_enterprise_local_audit() {

    local report_root="/run"
    local report_file
    local exit_code=0
    local file

    [ -d "$report_root" ] && [ -w "$report_root" ] || report_root="/tmp"
    report_file="$(mktemp "${report_root}/bt-clean-enterprise-audit.XXXXXX")"

    echo
    echo "企业级本机核验报告：$report_file"

    {
        echo "============================================================"
        echo "宝塔日志清理 - 企业镜像级本机核验"
        echo "时间: $(date '+%Y-%m-%d %H:%M:%S')"
        echo "模式: enterprise-local"
        echo "============================================================"
        echo
        echo "关键文件与目录（应为 0/空）："
    } > "$report_file"

    {
        for file in \
            "/var/log/auth.log" \
            "/var/log/secure" \
            "/var/log/ssh.log" \
            "/var/log/sshd.log" \
            "/var/log/wtmp" \
            "/var/log/btmp" \
            "/var/log/faillog" \
            "/var/log/lastlog" \
            "/var/log/syslog" \
            "/var/log/messages" \
            "/var/log/daemon.log" \
            "/var/log/kern.log" \
            "/var/log/user.log" \
            "/var/log/cron" \
            "/var/log/cron.log" \
            "/var/log/dmesg" \
            "/var/log/dmesg.old" \
            "/var/log/dpkg.log" \
            "/var/log/apt/history.log" \
            "/var/log/apt/term.log" \
            "/var/log/yum.log" \
            "/var/log/dnf.log" \
            "/var/log/maillog" \
            "/var/log/audit.log" \
            "/root/.bash_history" \
            "/root/.zsh_history" \
            "/root/.mysql_history" \
            "/root/.psql_history" \
            "/root/.sqlite_history" \
            "/root/.python_history" \
            "/root/.node_repl_history" \
            "/root/.rediscli_history" \
            "/root/.mongosh_repl_history" \
            "/root/.php_history" \
            "/root/.viminfo" \
            "/root/.nano_history" \
            "/root/.config/fish/fish_history" \
            "/root/.local/share/fish/fish_history" \
            "/root/.aws/cli/history" \
            "/root/.lesshst" ; do
                if check_file_size "$file" 2>/dev/null; then
                    :
                else
                    exit_code=1
                fi
        done
        echo
        echo "检查清单：扩展日志目录（允许小量非日志数据，关注非零日志类文件）"
    } >> "$report_file"

    while IFS= read -r -d '' file; do
        if check_file_size "$file" >> "$report_file" 2>&1; then
            :
        else
            exit_code=1
        fi
    done < <(
        find /var/spool /tmp /var/tmp -maxdepth 6 \
            -type f \
            \( -name "*.log" -o -name "*.log.*" -o -name "*.log-[0-9]*" -o -name "*.log.gz" -o -name "*.log.xz" -o -name "*.log.zst" \) \
            -size +0c \
            -print0 2>/dev/null
    )

    echo
    if run_panel_db_audit >> "$report_file" 2>&1; then
        :
    else
        exit_code=1
    fi

    while IFS= read -r -d '' file; do
        if check_file_size "$file" >> "$report_file" 2>&1; then
            :
        else
            exit_code=1
        fi
    done < <(
        find /var/log \
            -maxdepth 1 \
            -type f \
            \( \
                -name "yum.log*" \
                -o -name "dnf.log*" \
                -o -name "dnf.rpm.log*" \
                -o -name "syslog*" \
            \) \
            -size +0c \
            -print0 2>/dev/null
    )

    if [ "$exit_code" -ne 0 ]; then
        {
            echo
            echo "审计结论：发现可见残留，建议继续使用 --enterprise-local --deep-db-scan --post-audit 或改为离线镜像化流程。"
        } >> "$report_file"
    else
        echo "审计结论：当前未发现可见残留（按脚本核验范围）。" >> "$report_file"
    fi

    cat "$report_file"
    rm -f -- "$report_file" 2>/dev/null || true
    return $exit_code
}

audit_nonempty_list() {

    local label="$1"
    local list_file="$2"
    local count

    [ -f "$list_file" ] || return 0
    count=$(wc -l < "$list_file" 2>/dev/null | tr -d ' ')
    count="${count:-0}"

    if [ "$count" -eq 0 ]; then
        echo "  [PASS] $label：0"
        return 0
    fi

    echo "  [FAIL] $label：${count} 项残留"
    sed -n '1,100p' "$list_file" | sed 's/^/         /'
    if [ "$count" -gt 100 ]; then
        echo "         ……仅显示前 100 项"
    fi
    return 1
}

audit_log_residual_list() {

    local label="$1"
    local list_file="$2"
    local manifest=""
    local work_root="/run"
    local residual_file
    local regenerated_file
    local file
    local residual_count
    local regenerated_count

    if [ -n "$SERVICE_GUARD_DIR" ] && [ -f "$SERVICE_GUARD_DIR/cleaned-paths" ]; then
        manifest="$SERVICE_GUARD_DIR/cleaned-paths"
    fi
    if [ -z "$manifest" ]; then
        audit_nonempty_list "$label" "$list_file"
        return $?
    fi

    [ -d "$work_root" ] && [ -w "$work_root" ] || work_root="/tmp"
    residual_file="$(mktemp "${work_root}/bt-clean-residual.XXXXXX")"
    regenerated_file="$(mktemp "${work_root}/bt-clean-regenerated.XXXXXX")"

    while IFS= read -r file; do
        [ -n "$file" ] || continue
        if grep -Fqx -- "$file" "$manifest" 2>/dev/null; then
            printf '%s\n' "$file" >> "$regenerated_file"
        else
            printf '%s\n' "$file" >> "$residual_file"
        fi
    done < "$list_file"

    residual_count=$(wc -l < "$residual_file" 2>/dev/null | tr -d ' ')
    regenerated_count=$(wc -l < "$regenerated_file" 2>/dev/null | tr -d ' ')
    residual_count="${residual_count:-0}"
    regenerated_count="${regenerated_count:-0}"

    if [ "$regenerated_count" -gt 0 ]; then
        echo "  [INFO] $label：${regenerated_count} 个文件已清零后由运行中服务重新写入（不属于历史残留）"
        [ "$VERBOSE" = "1" ] && sed -n '1,30p' "$regenerated_file" | sed 's/^/         /'
    fi

    if [ "$residual_count" -eq 0 ]; then
        echo "  [PASS] $label：历史残留 0"
        rm -f -- "$residual_file" "$regenerated_file" 2>/dev/null || true
        return 0
    fi

    echo "  [FAIL] $label：${residual_count} 项未被本次清理覆盖"
    sed -n '1,100p' "$residual_file" | sed 's/^/         /'
    [ "$residual_count" -gt 100 ] && echo "         ……仅显示前 100 项"
    rm -f -- "$residual_file" "$regenerated_file" 2>/dev/null || true
    return 1
}

run_zero_tolerance_audit() {

    local audit_root="$SERVICE_GUARD_DIR"
    local own_audit_root=0
    local exit_code=0
    local dir
    local list_file

    echo
    section "零容忍本机残留审计（严格只读）"
    echo "说明：此阶段不删除任何文件、不停止或重启 nginx、Docker、TCP 应用。"

    if [ "$SKIPPED_UNSAFE_FILES" -gt 0 ]; then
        echo "  [FAIL] 安全保护规则跳过了 ${SKIPPED_UNSAFE_FILES} 个目标；这些目标需要人工确认。"
        exit_code=1
    else
        echo "  [PASS] 未触发受保护路径跳过规则。"
    fi

    if [ -z "$audit_root" ] || [ ! -d "$audit_root" ]; then
        audit_root="$(mktemp -d /run/bt-clean-zero-audit.XXXXXX 2>/dev/null || mktemp -d /tmp/bt-clean-zero-audit.XXXXXX)"
        own_audit_root=1
    fi

    list_file="$audit_root/zt-var-log"
    : > "$list_file"
    if [ -d /var/log ]; then
        find /var/log -xdev \
            \( -path '/var/log/journal' -o -path '/var/log/journal/*' \) -prune -o \
            -type f -size +0c -print 2>/dev/null | sort -u > "$list_file"
    fi
    audit_log_residual_list "/var/log 全目录" "$list_file" || exit_code=1

    list_file="$audit_root/zt-kernel-ring"
    : > "$list_file"
    if command -v dmesg >/dev/null 2>&1; then
        dmesg 2>/dev/null > "$list_file" || true
        audit_nonempty_list "内核 ring buffer" "$list_file" || exit_code=1
    else
        echo "  [WARN] 无法读取 dmesg，内核 ring buffer 未核验"
        exit_code=1
    fi

    list_file="$audit_root/zt-runtime-journal"
    : > "$list_file"
    if command -v journalctl >/dev/null 2>&1 && [ -n "$JOURNAL_CLEAN_BOUNDARY_EPOCH" ]; then
        journalctl --quiet --no-pager --until "@$((JOURNAL_CLEAN_BOUNDARY_EPOCH - 1))" -n 1 2>/dev/null > "$list_file" || true
        if [ -s "$list_file" ]; then
            echo "  [FAIL] systemd journal：仍能查询到清理边界前的历史记录"
            exit_code=1
        else
            echo "  [PASS] systemd journal：清理边界前历史记录 0（活动文件可包含清理后的新事件）"
        fi
    else
        for dir in /run/log/journal /var/log/journal; do
            [ -d "$dir" ] || continue
            find "$dir" -xdev -type f -size +0c -print 2>/dev/null >> "$list_file"
        done
        sort -u "$list_file" -o "$list_file" 2>/dev/null || true
        audit_nonempty_list "systemd journal（无法建立清理时间边界）" "$list_file" || exit_code=1
    fi

    list_file="$audit_root/zt-app-logs"
    : > "$list_file"
    for dir in "$WWW_LOGS" "$PANEL_LOGS"; do
        [ -d "$dir" ] || continue
        find "$dir" -xdev -type f -size +0c -print 2>/dev/null >> "$list_file"
    done
    if [ -d "$CRON_LOGS" ]; then
        find "$CRON_LOGS" -xdev -type f -size +0c \
            \( -name '*.log' -o -name '*.log.*' -o -name '*.out' -o -name '*.txt' \) \
            -print 2>/dev/null >> "$list_file"
    fi
    for dir in /www/server/nginx/logs /www/server/apache/logs; do
        [ -d "$dir" ] || continue
        find "$dir" -xdev -type f -size +0c \
            \( -name '*.log' -o -name '*.log.*' -o -name '*access*' -o -name '*error*' -o -name '*.out' \) \
            -print 2>/dev/null >> "$list_file"
    done
    if [ -d /var/lib/docker/containers ]; then
        find /var/lib/docker/containers -xdev -type f -name '*-json.log' -size +0c -print 2>/dev/null >> "$list_file"
    fi
    sort -u "$list_file" -o "$list_file" 2>/dev/null || true
    audit_log_residual_list "网站/面板/Web/Docker 明确日志" "$list_file" || exit_code=1

    list_file="$audit_root/zt-rotated-metadata"
    : > "$list_file"
    for dir in /var/log "$WWW_LOGS" "$PANEL_LOGS" /www/server/nginx/logs /www/server/apache/logs; do
        [ -d "$dir" ] || continue
        find "$dir" -xdev -type f \
            \( \
                -name "*.log.[0-9]*" \
                -o -name "*.log-[0-9]*" \
                -o -name "*.log_[0-9]*" \
                -o -name "*.gz" \
                -o -name "*.xz" \
                -o -name "*.zst" \
                -o -name "*.bak" \
                -o -name "*.[0-9]" \
                -o -name "*.old" \
                -o -name "syslog.[0-9]*" \
                -o -name "messages-[0-9]*" \
                -o -name "secure-[0-9]*" \
            \) -print 2>/dev/null >> "$list_file"
    done
    sort -u "$list_file" -o "$list_file" 2>/dev/null || true
    audit_nonempty_list "历史轮转日志文件名元数据（0B 也计为残留）" "$list_file" || exit_code=1

    list_file="$audit_root/zt-history"
    : > "$list_file"
    for dir in /root /home; do
        [ -d "$dir" ] || continue
        find "$dir" -xdev -type f -size +0c \
            \( \
                -name '.bash_history' \
                -o -name '.zsh_history' \
                -o -name '.mysql_history' \
                -o -name '.psql_history' \
                -o -name '.sqlite_history' \
                -o -name '.python_history' \
                -o -name '.node_repl_history' \
                -o -name '.rediscli_history' \
                -o -name '.mongosh_repl_history' \
                -o -name '.php_history' \
                -o -name '.viminfo' \
                -o -name '.nano_history' \
                -o -name 'fish_history' \
                -o -path '*/.aws/cli/history' \
                -o -name '.lesshst' \
            \) -print 2>/dev/null >> "$list_file"
    done
    sort -u "$list_file" -o "$list_file" 2>/dev/null || true
    audit_nonempty_list "本机用户历史文件" "$list_file" || exit_code=1

    list_file="$audit_root/zt-runtime-login"
    : > "$list_file"
    for dir in /run/utmp /var/run/utmp; do
        [ -f "$dir" ] && [ -s "$dir" ] && echo "$dir" >> "$list_file"
    done
    sort -u "$list_file" -o "$list_file" 2>/dev/null || true
    audit_nonempty_list "运行时登录会话记录（utmp）" "$list_file" || exit_code=1

    list_file="$audit_root/zt-crash"
    : > "$list_file"
    for dir in /var/lib/systemd/coredump /var/lib/apport/coredump /var/crash; do
        [ -d "$dir" ] || continue
        find "$dir" -xdev -type f -size +0c -print 2>/dev/null >> "$list_file"
    done
    sort -u "$list_file" -o "$list_file" 2>/dev/null || true
    audit_nonempty_list "崩溃转储" "$list_file" || exit_code=1

    list_file="$audit_root/zt-service-candidates"
    : > "$list_file"
    find /usr/local /opt /srv /data /www \
        \( \
            -path '/www/wwwroot' \
            -o -path '/www/wwwroot/*' \
            -o -path '/www/server/data' \
            -o -path '/www/server/data/*' \
            -o -path '/www/server/panel/data' \
            -o -path '/www/server/panel/data/*' \
            -o -path '/www/server/nginx/conf' \
            -o -path '/www/server/nginx/conf/*' \
            -o -path '/www/server/apache/conf' \
            -o -path '/www/server/apache/conf/*' \
            -o -path '/www/server/nginx/src' \
            -o -path '/www/server/nginx/src/*' \
            -o -path '*/site-packages/*/tests' \
            -o -path '*/site-packages/*/tests/*' \
        \) -prune -o \
        -type f -size +0c \
        \( -name '*.log' -o -name '*.log.*' -o -name '*.log-[0-9]*' -o -name '*.log.gz' -o -name '*.log.xz' -o -name '*.log.zst' \) \
        -print 2>/dev/null | sort -u > "$list_file"
    audit_log_residual_list "扩展服务运行日志" "$list_file" || exit_code=1

    list_file="$audit_root/zt-docker-volume-candidates"
    : > "$list_file"
    if [ -d /var/lib/docker/volumes ]; then
        # 只扫描明确的日志路径/文件名，不把数据库、配置或其他卷数据算作日志。
        find /var/lib/docker/volumes -xdev -type f -size +0c \
            \( \
                -path '*/_data/log/*' \
                -o -path '*/_data/logs/*' \
                -o -name '*.log' \
                -o -name '*.log.*' \
                -o -name '*.log-[0-9]*' \
                -o -name '*.out' \
            \) \
            -print 2>/dev/null | sort -u > "$list_file"
    fi
    if [ "$CLEAN_DOCKER_VOLUME_LOGS" = "1" ]; then
        audit_log_residual_list "Docker 数据卷内明确日志" "$list_file" || exit_code=1
    else
        audit_nonempty_list "Docker 数据卷内日志候选（未开启清理，仅报告）" "$list_file" || exit_code=1
    fi

    list_file="$audit_root/zt-sqlite-sidecars"
    : > "$list_file"
    for dir in "${PANEL_DB_DIRS[@]}"; do
        [ -d "$dir" ] || continue
        find "$dir" -xdev -type f -size +0c \
            \( -name '*.db-wal' -o -name '*.db-shm' -o -name '*.db-journal' -o -name '*.sqlite-wal' -o -name '*.sqlite-journal' \) \
            -print 2>/dev/null >> "$list_file"
    done
    sort -u "$list_file" -o "$list_file" 2>/dev/null || true
    audit_nonempty_list "面板 SQLite WAL/SHM/Journal 旁路文件（只报告）" "$list_file" || exit_code=1

    list_file="$audit_root/zt-protected-data-logs"
    : > "$list_file"
    if [ -d /www/server/data ]; then
        find /www/server/data -maxdepth 2 -type f -size +0c \
            \( \
                -name 'mysql-bin.[0-9]*' \
                -o -name 'binlog.[0-9]*' \
                -o -name '*-bin.[0-9]*' \
                -o -name 'relay-log.[0-9]*' \
                -o -name 'relay-bin.[0-9]*' \
            \) -print 2>/dev/null >> "$list_file"
    fi
    if [ -f /var/lib/lastlog/lastlog2.db ] && [ -s /var/lib/lastlog/lastlog2.db ]; then
        echo /var/lib/lastlog/lastlog2.db >> "$list_file"
    fi
    for dir in /root /home; do
        [ -d "$dir" ] || continue
        find "$dir" -xdev -type f -size +0c \( -path '*/.ssh/known_hosts' -o -path '*/.ssh/known_hosts.old' \) -print 2>/dev/null >> "$list_file"
    done
    sort -u "$list_file" -o "$list_file" 2>/dev/null || true
    audit_nonempty_list "受保护的事务/登录/连接历史载体（只报告，自动删除可能破坏恢复、复制或连接信任）" "$list_file" || exit_code=1

    echo
    echo "面板数据库日志表："
    run_panel_db_audit || exit_code=1
    echo "面板数据库模糊候选表（只报告，避免误删任务/会话/配置）："
    run_panel_db_ambiguous_audit || true

    list_file="$audit_root/zt-open-deleted"
    : > "$list_file"
    if command -v lsof >/dev/null 2>&1; then
        lsof +L1 -nP 2>/dev/null | awk 'NR == 1 || tolower($0) ~ /(log|journal|audit|wtmp|btmp|history|\/www\/wwwlogs|\/panel\/logs)/' > "$list_file" || true
        if [ "$(wc -l < "$list_file" 2>/dev/null | tr -d ' ')" -gt 1 ]; then
            echo "  [FAIL] 发现已删除但仍被进程持有的日志对象："
            sed -n '1,101p' "$list_file" | sed 's/^/         /'
            exit_code=1
        else
            echo "  [PASS] 已删除但仍被进程持有的日志对象：0"
        fi
    else
        echo "  [WARN] 未安装 lsof，无法核验已删除但仍打开的日志对象"
        exit_code=1
    fi

    echo
    run_service_guard_audit || exit_code=1

    echo
    echo "受保护但可能包含镜像身份的项目（只提示，不自动删除）："
    if [ -s /etc/machine-id ]; then
        echo "  [REVIEW] /etc/machine-id 仍包含当前系统身份；它不是日志，在线清理不自动置空。"
    fi
    if [ -d /var/lib/cloud/instances ] && find /var/lib/cloud/instances -mindepth 1 -maxdepth 1 -type d -print -quit 2>/dev/null | grep -q .; then
        find /var/lib/cloud/instances -mindepth 1 -maxdepth 1 -type d -print 2>/dev/null | sed 's/^/  [REVIEW] cloud-init 实例状态：/'
    fi
    if find /etc/ssh -maxdepth 1 -type f -name 'ssh_host_*_key' -print -quit 2>/dev/null | grep -q .; then
        find /etc/ssh -maxdepth 1 -type f -name 'ssh_host_*_key' -print 2>/dev/null | sed 's/^/  [REVIEW] SSH 主机私钥：/'
    fi
    if [ -r /proc/swaps ] && [ "$(tail -n +2 /proc/swaps 2>/dev/null | wc -l | tr -d ' ')" -gt 0 ]; then
        echo "  [REVIEW] 当前启用了 swap，交换区可能保留历史内存页；在线 swapoff 可能造成 OOM，因此未自动处理。"
        exit_code=1
    else
        echo "  [PASS] 未检测到活动 swap。"
    fi
    if [ -d /www/backup ] && find /www/backup -type f -size +0c -print -quit 2>/dev/null | grep -q .; then
        echo "  [REVIEW] /www/backup 仍有业务备份；已单独清理 site_backup_log，不删除备份包。"
    fi

    if command -v conntrack >/dev/null 2>&1 && [ "$(conntrack -C 2>/dev/null || echo 0)" -gt 0 ]; then
        echo "  [INFO] 内核 conntrack 中仍有活动连接元数据；为保持 SSH/TCP 会话未清空。"
    fi

    list_file="$audit_root/zt-local-snapshots"
    : > "$list_file"
    if command -v lvs >/dev/null 2>&1; then
        lvs --noheadings -o lv_attr,lv_path 2>/dev/null | awk '$1 ~ /^[sS]/ {print "LVM " $0}' >> "$list_file"
    fi
    if command -v zfs >/dev/null 2>&1; then
        zfs list -H -t snapshot -o name 2>/dev/null | sed 's/^/ZFS /' >> "$list_file"
    fi
    if command -v btrfs >/dev/null 2>&1 && [ "$(findmnt -n -o FSTYPE / 2>/dev/null)" = "btrfs" ]; then
        btrfs subvolume list -s / 2>/dev/null | sed 's/^/BTRFS /' >> "$list_file"
    fi
    if [ -s "$list_file" ]; then
        echo "  [REVIEW] 检测到本机文件系统/LVM 快照，快照可能保留清理前数据："
        sed -n '1,100p' "$list_file" | sed 's/^/         /'
        exit_code=1
    else
        echo "  [PASS] 未检测到可见的 LVM/ZFS/Btrfs 本机快照。"
    fi

    if command -v findmnt >/dev/null 2>&1; then
        echo "  [INFO] 根文件系统类型：$(findmnt -n -o FSTYPE / 2>/dev/null || echo unknown)。安全覆写在 SSD、COW、RAID 或云块存储上不等同于可证明的物理擦除。"
    fi

    echo
    echo "重要限制：当前 SSH/终端进程的内存历史不能由 curl 管道中的子 shell 清除；退出会话时还可能重新写入历史或登出记录。"
    if [ "$exit_code" -eq 0 ]; then
        echo "零容忍审计结论：PASS（本次核验范围内未发现清理边界前的可见历史日志残留，关键应用状态保持正常）。"
    else
        echo "零容忍审计结论：FAIL（存在历史残留或无法核验项；未为追求通过而删除模糊业务文件）。"
    fi

    if [ "$own_audit_root" -eq 1 ]; then
        find "$audit_root" -mindepth 1 -maxdepth 1 -type f -delete 2>/dev/null || true
        rmdir "$audit_root" 2>/dev/null || true
    fi

    return $exit_code
}

section() {
    echo
    echo "------------------------------------------------------------"
    echo "$1"
    echo "------------------------------------------------------------"
}

# ============================================================
# 0. 面板服务停启（可选）
# ============================================================

if [ "$ZERO_TOLERANCE_AUDIT" = "1" ]; then
    section "清理前应用健康基线"
    capture_service_guard || true
fi

if [ "$STOP_PANEL_DURING_CLEAN" = "1" ]; then
    if is_panel_process_running; then
        PANEL_STOPPED_BY_SCRIPT=1
    fi
    toggle_panel_service stop || true
fi

# ============================================================
# 显示清理前磁盘空间
# ============================================================

section "[0/10] 清理前磁盘使用情况"

df -h / 2>/dev/null || true

echo
echo "/www 当前占用："

du -sh /www 2>/dev/null || true

if [ -d "$WWW_LOGS" ]; then
    echo
    echo "网站日志："
    du -sh "$WWW_LOGS" 2>/dev/null || true
fi

if [ -d "$PANEL_LOGS" ]; then
    echo
    echo "面板日志："
    du -sh "$PANEL_LOGS" 2>/dev/null || true
fi


# ============================================================
# 1. 网站日志
# ============================================================

section "[1/10] 清理网站日志 /www/wwwlogs"

if [ -d "$WWW_LOGS" ]; then

    #
    # 当前正在写入的网站日志
    #
    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find "$WWW_LOGS" \
        -type f \
        \( \
            -name "*.log" \
            -o -name "*.log.*" \
            -o -name "*access*" \
            -o -name "*error*" \
            -o -name "*.txt" \
            -o -name "*.out" \
        \) \
        -print0 2>/dev/null
    )

    #
    # 删除历史轮转日志
    #
    while IFS= read -r -d '' file; do
        delete_file "$file"
    done < <(
        find "$WWW_LOGS" \
        -type f \
        \( \
            -name "*.gz" \
            -o -name "*.zip" \
            -o -name "*.log.[0-9]*" \
            -o -name "*.log-*" \
            -o -name "*.log_*" \
            -o -name "*.bak" \
            -o -name "*.tmp" \
        \) \
        -print0 2>/dev/null
    )

    #
    # 兜底清理：清空 /www/wwwlogs 下仍有内容的其他日志文件
    #
    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find "$WWW_LOGS" \
        -type f \
        -size +0c \
        -print0 2>/dev/null
    )

else
    echo "  未发现网站日志目录。"
fi


# ============================================================
# 2. 宝塔网站历史备份日志
# ============================================================

section "[2/10] 清理网站历史轮转日志"

HISTORY_DIR="/www/wwwlogs/history_backups"

if [ -d "$HISTORY_DIR" ]; then

    while IFS= read -r -d '' file; do
        delete_file "$file"
    done < <(
        find "$HISTORY_DIR" \
        -type f \
        -print0 2>/dev/null
    )

    #
    # 删除空目录，但保留 history_backups 本身
    #
    find "$HISTORY_DIR" \
        -mindepth 1 \
        -type d \
        -empty \
        -delete 2>/dev/null || true

else
    echo "  未发现 history_backups。"
fi


# ============================================================
# 3. 宝塔面板运行日志
# ============================================================

section "[3/10] 清理宝塔面板运行日志"

if [ -d "$PANEL_LOGS" ]; then

    #
    # /www/server/panel/logs 专门用于面板运行日志，
    # 因此直接清空其中普通文件。
    #
    # 不删除目录本身。
    #

    # 清理面板日志目录下所有文本日志（包含 request、token、task 等子目录）
    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find "$PANEL_LOGS" \
        -type f \
        ! -name "*.db" \
        ! -name "*.sqlite" \
        ! -name "*.sqlite3" \
        -print0 2>/dev/null
    )

    #
    # 兜底清理：清空面板日志目录下仍有数据的文件（避免 miss 条件漏掉）
    #
    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find "$PANEL_LOGS" \
        -type f \
        ! -name "*.db" \
        ! -name "*.sqlite" \
        ! -name "*.sqlite3" \
        -size +0c \
        -print0 2>/dev/null
    )

    #
    # 面板登录/操作日志（在部分版本中会落在 request 目录）
    #
    if [ -d "$PANEL_REQUEST_LOGS" ]; then
        echo
        echo "清理请求/操作日志目录：$PANEL_REQUEST_LOGS"
        while IFS= read -r -d '' file; do
            truncate_file "$file"
        done < <(
            find "$PANEL_REQUEST_LOGS" \
            -type f \
            ! -name "*.db" \
            ! -name "*.sqlite" \
            ! -name "*.sqlite3" \
            -print0 2>/dev/null
        )
    fi

    while IFS= read -r -d '' file; do
        delete_file "$file"
    done < <(
        find "$PANEL_LOGS" -type f \
            \( \
                -name "*.log.[0-9]*" \
                -o -name "*.log-[0-9]*" \
                -o -name "*.log_[0-9]*" \
                -o -name "*.gz" \
                -o -name "*.xz" \
                -o -name "*.zst" \
                -o -name "*.bak" \
            \) -print0 2>/dev/null
    )

    #
    # 登录/操作日志也可能写到默认 SQLite 数据库 default.db
    # 默认按 CLEAN_PANEL_DB_LOGS=1 清理，若需保留可改为 0。
    #
    if [ "$CLEAN_PANEL_DB_LOGS" = "1" ]; then
        sqlite3_clean_panel_dbs
    else
        if [ "$VERBOSE" = "1" ]; then
            echo "  已关闭数据库日志清理。"
        fi
    fi

    #
    # 清理空目录
    #
    find "$PANEL_LOGS" \
        -mindepth 1 \
        -type d \
        -empty \
        -delete 2>/dev/null || true

else
    echo "  未发现面板日志目录。"
fi


# ============================================================
# 4. 宝塔计划任务日志
# ============================================================

section "[4/10] 清理宝塔计划任务日志"

if [ -d "$CRON_LOGS" ]; then

    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find "$CRON_LOGS" \
        -maxdepth 1 \
        -type f \
        -name "*.log" \
        -print0 2>/dev/null
    )

else
    echo "  未发现宝塔计划任务日志目录。"
fi


# ============================================================
# 5. Nginx / Apache 软件日志
# ============================================================

section "[5/10] 清理 Web 服务软件日志"

WEB_LOG_DIRS=(
    "/www/server/nginx/logs"
    "/www/server/apache/logs"
)

for logdir in "${WEB_LOG_DIRS[@]}"; do

    [ -d "$logdir" ] || continue

    echo
    echo "目录：$logdir"

    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find "$logdir" \
        -type f \
        \( \
            -name "*.log" \
            -o -name "*error*" \
            -o -name "*access*" \
            -o -name "*.txt" \
            -o -name "*.out" \
        \) \
        -print0 2>/dev/null
    )

    while IFS= read -r -d '' file; do
        delete_file "$file"
    done < <(
        find "$logdir" \
        -type f \
        \( \
            -name "*.gz" \
            -o -name "*.log.[0-9]*" \
            -o -name "*.log-*" \
            -o -name "*.log_*" \
            -o -name "*.zip" \
            -o -name "*.bak" \
        \) \
        -print0 2>/dev/null
    )

done


# ============================================================
# 6. PHP 日志
# ============================================================

section "[6/10] 清理 PHP 日志"

if [ -d "/www/server/php" ]; then

    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find /www/server/php \
        -type f \
        \( \
            -name "*.log" \
            -o -name "php-fpm.log" \
            -o -name "slow.log" \
        \) \
        -print0 2>/dev/null
    )

else
    echo "  未发现 PHP 安装目录。"
fi


# ============================================================
# 7. MySQL / MariaDB / Redis 常规运行日志
# ============================================================

section "[7/10] 清理数据库软件运行日志"

#
# MySQL / MariaDB
#
# 注意：
# 只处理明确的日志文件。
# 不删除 ibdata、binlog、数据库目录等业务数据。
#

if [ -d "/www/server/data" ]; then

    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find /www/server/data \
        -maxdepth 1 \
        -type f \
        \( \
            -name "*.err" \
            -o -name "*slow*.log" \
            -o -name "mysql*.log" \
            -o -name "mariadb*.log" \
        \) \
        -print0 2>/dev/null
    )

fi


#
# Redis
#

REDIS_LOGS=(
    "/www/server/redis/redis.log"
    "/www/server/redis/logs/redis.log"
)

for file in "${REDIS_LOGS[@]}"; do
    [ -f "$file" ] && truncate_file "$file"
done


# ============================================================
# 8. Docker JSON 日志
# ============================================================

section "[8/10] 清理 Docker 容器日志"

if [ -d "/var/lib/docker/containers" ]; then

    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find /var/lib/docker/containers \
        -type f \
        -name "*-json.log" \
        -print0 2>/dev/null
    )

else
    echo "  未发现 Docker containers 日志目录。"
fi

if [ "$CLEAN_DOCKER_VOLUME_LOGS" = "1" ] && [ -d "/var/lib/docker/volumes" ]; then
    echo
    echo "清理 Docker 数据卷中的明确应用日志（保留卷、目录和文件节点）："
    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find /var/lib/docker/volumes -xdev -type f -size +0c \
            \( \
                -path "*/_data/log/*" \
                -o -path "*/_data/logs/*" \
                -o -name "*.log" \
                -o -name "*.log.*" \
                -o -name "*.log-[0-9]*" \
                -o -name "*.out" \
            \) \
            -print0 2>/dev/null
    )
elif [ -d "/var/lib/docker/volumes" ]; then
    echo "  未开启 Docker 数据卷日志清理；仅清理容器 JSON 日志。"
fi


# ============================================================
# 9. 系统 SSH / 审计日志（可选）
# ============================================================

section "[9/10] 清理系统 SSH/审计日志"

if [ "$CLEAN_SSH_LOGS" = "1" ]; then

    SSH_LOG_FILES=(
        "/var/log/auth.log"
        "/var/log/secure"
        "/var/log/ssh.log"
        "/var/log/sshd.log"
        "/var/log/btmp"
        "/var/log/wtmp"
        "/var/log/faillog"
        "/var/log/lastlog"
        "/var/log/tallylog"
        "/run/utmp"
    )

    for file in "${SSH_LOG_FILES[@]}"; do
        truncate_file "$file"
    done

    while IFS= read -r -d '' file; do
        delete_file "$file"
    done < <(
        find /var/log \
            -maxdepth 1 \
            -type f \
            \( \
                -name "auth.log.*" \
                -o -name "secure.*" \
                -o -name "ssh.log.*" \
                -o -name "sshd.log.*" \
                -o -name "btmp.*" \
                -o -name "wtmp.*" \
            \) \
            -print0 2>/dev/null
    )

else
    echo "  未开启 --clean-ssh-logs，不清理 SSH 身份认证日志。"
fi

if [ "$CLEAN_SENSITIVE_SYSTEM_LOGS" = "1" ]; then

    echo "  清理系统主日志（常见系统核心日志文件）"

    SENSITIVE_SYSTEM_LOG_FILES=(
        "/var/log/syslog"
        "/var/log/messages"
        "/var/log/daemon.log"
        "/var/log/kern.log"
        "/var/log/user.log"
        "/var/log/cron"
        "/var/log/cron.log"
        "/var/log/boot.log"
        "/var/log/mail.log"
        "/var/log/maillog"
        "/var/log/dmesg"
        "/var/log/dmesg.old"
        "/var/log/anaconda.log"
        "/var/log/yum.log"
        "/var/log/dnf.log"
        "/var/log/alternatives.log"
    )

    for file in "${SENSITIVE_SYSTEM_LOG_FILES[@]}"; do
        truncate_file "$file"
    done

    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find /var/log \
            -maxdepth 1 \
            -type f \
            \( \
                -name "*.log" \
                -o -name "*.log.*" \
                -o -name "*.log-[0-9]*" \
                -o -name "*.log.[0-9]*" \
                -o -name "*.gz" \
                -o -name "*.[0-9]" \
                -o -name "wtmp*" \
                -o -name "btmp*" \
                -o -name "utmp*" \
                -o -name "lastlog" \
            \) \
            -print0 2>/dev/null
    )

    # 当前日志保留文件节点；历史轮转/压缩日志安全擦除后删除，避免残留文件名元数据。
    while IFS= read -r -d '' file; do
        delete_file "$file"
    done < <(
        find /var/log \
            -maxdepth 1 \
            -type f \
            \( \
                -name "*.log.[0-9]*" \
                -o -name "*.log-[0-9]*" \
                -o -name "*.log_[0-9]*" \
                -o -name "*.gz" \
                -o -name "*.xz" \
                -o -name "*.zst" \
                -o -name "*.[0-9]" \
                -o -name "*.old" \
                -o -name "syslog.[0-9]*" \
                -o -name "messages-[0-9]*" \
                -o -name "secure-[0-9]*" \
                -o -name "maillog-[0-9]*" \
            \) \
            -print0 2>/dev/null
    )

    if command -v journalctl >/dev/null 2>&1; then
        # vacuum 只删除归档文件。先记录边界并旋转，后续审计按“边界前是否仍有记录”判断，
        # 不把 journald 为继续运行而创建的新活动文件误判为历史残留。
        JOURNAL_CLEAN_BOUNDARY_EPOCH="$(date +%s)"
        journalctl --rotate --vacuum-time=1s --vacuum-size=1K >/dev/null 2>&1 || true
        echo "  已清理 systemd-journal 归档；新活动 journal 允许继续记录清理后的事件。"
    fi

    if command -v dmesg >/dev/null 2>&1; then
        dmesg -C >/dev/null 2>&1 || true
        echo "  已尝试清空内核 ring buffer。"
    fi

    for file in /var/account/pacct /var/log/account/pacct /var/log/pacct /var/log/acct; do
        truncate_file "$file"
    done

    for extra_dir in /var/log/sa /var/log/sysstat; do
        [ -d "$extra_dir" ] || continue
        while IFS= read -r -d '' file; do
            delete_file "$file"
        done < <(find "$extra_dir" -xdev -type f -print0 2>/dev/null)
    done

    for extra_dir in /tmp /var/tmp; do
        [ -d "$extra_dir" ] || continue
        while IFS= read -r -d '' file; do
            delete_file "$file"
        done < <(find "$extra_dir" -xdev -type f \( -name 'sosreport-*' -o -name 'sos-collector-*' \) -print0 2>/dev/null)
    done

fi

if [ "$CLEAN_SYS_AUDIT_LOGS" = "1" ]; then
    if [ -d "/var/log/audit" ]; then
        while IFS= read -r -d '' file; do
            truncate_file "$file"
        done < <(
            find /var/log/audit \
                -type f \
                \( -name "*.log" -o -name "*audit*" \) \
                -print0 2>/dev/null
        )
        while IFS= read -r -d '' file; do
            delete_file "$file"
        done < <(
            find /var/log/audit \
                -type f \
                \( -name "*.log.[0-9]*" -o -name "*.log-[0-9]*" -o -name "*.gz" -o -name "*.xz" -o -name "*.zst" \) \
                -print0 2>/dev/null
        )
    else
        echo "  未发现 /var/log/audit。"
    fi
fi

if [ "$CLEAN_HISTORY_FILES" = "1" ]; then
    echo "  清理常用命令/会话历史文件"

    HISTORY_FILES=(
        "/root/.bash_history"
        "/root/.zsh_history"
        "/root/.mysql_history"
        "/root/.psql_history"
        "/root/.sqlite_history"
        "/root/.python_history"
        "/root/.node_repl_history"
        "/root/.rediscli_history"
        "/root/.mongosh_repl_history"
        "/root/.php_history"
        "/root/.viminfo"
        "/root/.nano_history"
        "/root/.config/fish/fish_history"
        "/root/.local/share/fish/fish_history"
        "/root/.aws/cli/history"
        "/root/.lesshst"
    )

    for file in "${HISTORY_FILES[@]}"; do
        truncate_file "$file"
    done

    if [ -d "/home" ]; then
        while IFS= read -r -d '' file; do
            truncate_file "$file"
        done < <(
            find /home \
                -type f \
                \( \
                    -name ".bash_history" \
                    -o -name ".zsh_history" \
                    -o -name ".mysql_history" \
                    -o -name ".psql_history" \
                    -o -name ".sqlite_history" \
                    -o -name ".python_history" \
                    -o -name ".node_repl_history" \
                    -o -name ".rediscli_history" \
                    -o -name ".mongosh_repl_history" \
                    -o -name ".php_history" \
                    -o -name ".viminfo" \
                    -o -name ".nano_history" \
                    -o -name "fish_history" \
                    -o -path "*/.aws/cli/history" \
                    -o -name ".lesshst" \
                \) \
                -print0 2>/dev/null
        )
    fi
fi

if [ "$ENTERPRISE_LOCAL_MODE" = "1" ]; then
    run_enterprise_local_cleanup
fi


# ============================================================
# 刷新磁盘
# ============================================================

sync 2>/dev/null || true

if [ "$STOP_PANEL_DURING_CLEAN" = "1" ] && [ "$KEEP_PANEL_STOPPED" != "1" ]; then
    if restart_panel_with_recovery; then
        PANEL_RESTORED=1
    else
        echo "  [WARN] 面板未能自动恢复，请检查原因后手动执行："
        echo "       /etc/init.d/bt restart"
        echo "       bt restart"
        echo "       systemctl restart bt"
        echo "       service bt restart"
    fi
fi


# ============================================================
# 最终结果
# ============================================================

section "清理完成"

echo "处理文件数量：$TOTAL_FILES"
echo "安全保护跳过：$SKIPPED_UNSAFE_FILES"
echo
echo "完成时间：$(date '+%Y-%m-%d %H:%M:%S')"
echo

echo "清理后磁盘："
df -h / 2>/dev/null || true

echo

if [ -d "$WWW_LOGS" ]; then
    echo "网站日志当前占用："
    du -sh "$WWW_LOGS" 2>/dev/null || true
fi

if [ -d "$PANEL_LOGS" ]; then
    echo
    echo "面板运行日志当前占用："
    du -sh "$PANEL_LOGS" 2>/dev/null || true
fi

echo
echo "============================================================"
echo " 宝塔日志清理完成"
echo "============================================================"
echo

if [ "$POST_CHECK" = "1" ] && [ "$CLEAN_POST_AUDIT" != "1" ]; then
    echo "数据库残留核验（>0 行）："
    run_panel_db_audit
    echo
fi

if [ "$CLEAN_POST_AUDIT" = "1" ]; then
    run_post_audit
fi
