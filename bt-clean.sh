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

SCRIPT_VERSION="2026.08.22-safe-all-mode-01"

# ============================================================
# 基础配置
# ============================================================

BT_ROOT="/www"
WWW_LOGS="/www/wwwlogs"
PANEL_LOGS="/www/server/panel/logs"
PANEL_REQUEST_LOGS="$PANEL_LOGS/request"
PANEL_DB="/www/server/panel/data/default.db"
PANEL_ROOT="/www/server/panel"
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
FILE_WIPE_MODE="${FILE_WIPE_MODE:-secure}"
CLEAN_ALL_MODE="${CLEAN_ALL_MODE:-0}"
CLEAN_POST_AUDIT="${CLEAN_POST_AUDIT:-0}"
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
    "login"
    "login_log"
    "login_logs"
    "logins"
    "op_log"
    "operation_log"
    "operation_logs"
    "request_logs"
    "requests"
    "events"
    "event_log"
    "event_logs"
    "user_login"
    "login_info"
    "client_info"
    "request"
    "operate_log"
    "audit_log"
    "audit_logs"
    "security_log"
    "security_logs"
    "access_log"
    "access_logs"
    "session_log"
    "session_logs"
    "task"
    "tasks"
    "task_log"
    "task_logs"
)

TOTAL_FILES=0
MAX_PANEL_START_ATTEMPTS=5
PANEL_READY_TIMEOUT_SEC=120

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
#   --all                         企业镜像级清理（基础日志 + SSH/Audit + 系统主日志 + 历史记录）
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
        --all)
            CLEAN_ALL_MODE=1
            CLEAN_PANEL_DB_DEEP_SCAN=1
            CLEAN_SENSITIVE_SYSTEM_LOGS=1
            CLEAN_SSH_LOGS=1
            CLEAN_SYS_AUDIT_LOGS=1
            CLEAN_HISTORY_FILES=1
            POST_CHECK=1
            CLEAN_POST_AUDIT=1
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
            echo "Usage: bash bt-clean.sh [--stop-panel] [--keep-panel-stopped] [--clean-db-logs|--keep-db-logs] [--deep-db-scan] [--clean-ssh-logs|--clean-sensitive-system-logs] [--clean-sys-audit] [--all] [--truncate] [--post-check] [--post-audit] [--verbose]"
            echo "       --stop-panel: 清理期间暂停BT面板服务，清完后再启动（推荐交付场景）"
            echo "       默认不传 --stop-panel，推荐用于生产环境，避免短暂 502。"
            echo "       --keep-panel-stopped: 清理后保持BT面板停止"
            echo "       --clean-db-logs: 清理面板常见日志库（默认）"
            echo "       --deep-db-scan: 扫描面板数据库目录，清理更多日志表"
            echo "       --all: 企业镜像级清理（基础日志 + SSH/Audit + 系统主日志 + 历史记录）"
            echo "       --clean-ssh-logs: 清理系统 SSH 认证日志（auth/secure/btmp/wtmp）"
            echo "       --clean-sys-audit: 清理系统审计日志（/var/log/audit）"
            echo "       --clean-sensitive-system-logs: 一键清空敏感系统日志（ssh/audit/系统日志/journal）"
            echo "       --truncate: 使用 truncate 清空（不做安全擦除，默认是安全擦除）"
            echo "       --post-check: 清理后检查面板日志数据库中残留行数"
            echo "       --post-audit: 清理后执行企业级残留核验（非空文件/关键文件/数据库）"
            echo "       --keep-db-logs: 不清理面板日志数据库表"
            echo "       示例：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --deep-db-scan --post-check --verbose"
            echo "       示例2（镜像级）：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --all --verbose"
            echo "       示例3（镜像级 + 强制核验）：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --all --post-audit --verbose"
            echo "       示例4（仅使用 truncate）：curl -fsSL https://aliao.ai/bt-clean.sh | bash -s -- --truncate --post-check --verbose"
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

truncate_file_plain() {

    local file="$1"
    local real_file="$1"
    local size

    [ -f "$file" ] || return 0
    if [ -L "$file" ]; then
        real_file="$(readlink -f "$file")"
    fi

    [ -f "$real_file" ] || return 0

    size=$(stat -c %s "$real_file" 2>/dev/null || echo 0)

    if [ "$size" -gt 0 ]; then
        if [ "$VERBOSE" = "1" ]; then
            printf "  清空 %-70s %s\n" "$real_file" "$(numfmt --to=iec "$size" 2>/dev/null || echo "${size}B")"
        fi
        truncate -s 0 "$real_file" 2>/dev/null || true
        TOTAL_FILES=$((TOTAL_FILES + 1))
    fi
}

truncate_file_secure() {

    local file="$1"
    local real_file="$1"
    local size
    local bs="4194304"
    local blocks

    [ -f "$file" ] || return 0
    if [ -L "$file" ]; then
        real_file="$(readlink -f "$file")"
    fi

    [ -f "$real_file" ] || return 0

    size=$(stat -c %s "$real_file" 2>/dev/null || echo 0)

    if [ "$size" -gt 0 ]; then
        if [ "$VERBOSE" = "1" ]; then
            printf "  安全擦除 %-70s %s\n" "$real_file" "$(numfmt --to=iec "$size" 2>/dev/null || echo "${size}B")"
        fi

        if command -v shred >/dev/null 2>&1; then
            shred -n 3 -z -- "$real_file" >/dev/null 2>&1 || true
        else
            blocks=$(( (size + bs - 1) / bs ))
            if command -v dd >/dev/null 2>&1; then
                dd if=/dev/zero of="$real_file" bs="$bs" count="$blocks" conv=fsync >/dev/null 2>&1 || true
            fi
        fi

        : > "$real_file" 2>/dev/null || truncate -s 0 "$real_file" 2>/dev/null || true
        TOTAL_FILES=$((TOTAL_FILES + 1))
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

    if [ "$VERBOSE" = "1" ]; then
        printf "  删除 %s\n" "$file"
    fi

    rm -f -- "$file" 2>/dev/null || true

    TOTAL_FILES=$((TOTAL_FILES + 1))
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

sqlite3_has_table() {

    local db="$1"
    local table="$2"

    [ -f "$db" ] || return 1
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

    if sqlite3_has_table "$db" "$table"; then
        cnt=$(sqlite3 "$db" "SELECT COUNT(1) FROM \"$table\";" 2>/dev/null || echo 0)
        if [ "${cnt:-0}" -gt 0 ]; then
            if [ "$VERBOSE" = "1" ]; then
                printf "  清空 SQLite 表 %-50s rows=%s\n" "$table" "$cnt"
            fi
            sqlite3 "$db" "DELETE FROM \"$table\";" 2>/dev/null || true
            TOTAL_FILES=$((TOTAL_FILES + 1))
        fi
    fi
}

sqlite3_clean_matching_tables() {

    local db="$1"
    local table

    [ -f "$db" ] || return 0

    sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND (
        name LIKE '%log%' OR
        name LIKE '%login%' OR
        name LIKE '%history%' OR
        name LIKE '%operate%' OR
        name LIKE '%operation%' OR
        name LIKE '%event%' OR
        name LIKE '%request%' OR
        name LIKE '%audit%'
    );" 2>/dev/null | while IFS= read -r table; do
        [ -n "$table" ] && sqlite3_clean_table "$db" "$table"
    done
}

sqlite3_clean_matching_tables_deep() {

    local db="$1"
    local table

    [ -f "$db" ] || return 0

    sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND (
        name LIKE '%task%' OR
        name LIKE '%session%' OR
        name LIKE '%token%' OR
        name LIKE '%trace%' OR
        name LIKE '%activity%' OR
        name LIKE '%action%' OR
        name LIKE '%operate%' OR
        name LIKE '%record%'
    );" 2>/dev/null | while IFS= read -r table; do
        [ -n "$table" ] && sqlite3_clean_table "$db" "$table"
    done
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

        sqlite3_clean_panel_log_tables "$db"
        sqlite3_clean_matching_tables "$db"

        if [ "$CLEAN_PANEL_DB_DEEP_SCAN" = "1" ]; then
            sqlite3_clean_matching_tables_deep "$db"
        fi

        sqlite3 "$db" "VACUUM;" 2>/dev/null || true
        sqlite3 "$db" "PRAGMA shrink_memory;" 2>/dev/null || true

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
    local count

    if [ ! -d "$dir" ]; then
        echo "  [SKIP] $label: 目录不存在（$dir）"
        return 0
    fi

    count=$(find "$dir" -type f -size +0c 2>/dev/null | wc -l)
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
            cnt=$(sqlite3 "$db" "SELECT COUNT(1) FROM \"$table\";" 2>/dev/null || echo 0)
            if [ "${cnt:-0}" -gt 0 ]; then
                has_issue=1
                printf "  [WARN] %s => %s: %s\n" "$db" "$table" "$cnt"
            fi
        done < <(sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND (
            name LIKE '%log%' OR
            name LIKE '%login%' OR
            name LIKE '%history%' OR
            name LIKE '%operate%' OR
            name LIKE '%operation%' OR
            name LIKE '%event%' OR
            name LIKE '%request%' OR
            name LIKE '%audit%' OR
            name LIKE '%task%' OR
            name LIKE '%session%' OR
            name LIKE '%token%' OR
            name LIKE '%action%'
        );" 2>/dev/null)
    done < "$db_list"

    rm -f "$db_list"

    if [ "$has_issue" -eq 0 ]; then
        echo "  [OK]   数据库日志表未发现非零残留。"
    else
        return 1
    fi
}

run_post_audit() {

    local exit_code=0

    echo
    section "清理后企业级残留审计"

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
        "Apache日志:/www/server/apache/logs" \
        "Docker容器日志:/var/lib/docker/containers"; do

        label="${pair%%:*}"
        dir="${pair#*:}"
        if check_dir_nonzero_files "$label" "$dir"; then
            :
        else
            exit_code=1
        fi
    done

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

if [ "$STOP_PANEL_DURING_CLEAN" = "1" ]; then
    toggle_panel_service stop
fi

# ============================================================
# 显示清理前磁盘空间
# ============================================================

section "[0/8] 清理前磁盘使用情况"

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

section "[1/8] 清理网站日志 /www/wwwlogs"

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

section "[2/8] 清理网站历史轮转日志"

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

section "[3/8] 清理宝塔面板运行日志"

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
        -size +0c \
        -print0 2>/dev/null
    )

    # 额外清理：面板目录下按命名特征匹配的文本日志文件
    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find "$PANEL_ROOT" \
        -type f \
        -regextype posix-extended \
        \( \
            -regex '.*/(.*(login|request|operate|operation|audit|event|security|token|access|error|task|trace|record|history).*)\.(log|txt|out|json|tmp)$' \
            -o -regex '.*/(.*(login|request|operate|operation|audit|event|security|token|access|error|task|trace|record|history).*)\.(log\.[0-9]+|log-[0-9]+|log_[0-9]+)$' \
        \) \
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
            -print0 2>/dev/null
        )
    fi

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

section "[4/8] 清理宝塔计划任务日志"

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

section "[5/8] 清理 Web 服务软件日志"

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

section "[6/8] 清理 PHP 日志"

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

section "[7/8] 清理数据库软件运行日志"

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

section "[8/9] 清理 Docker 容器日志"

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


# ============================================================
# 9. 系统 SSH / 审计日志（可选）
# ============================================================

section "[9/9] 清理系统 SSH/审计日志"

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
    )

    for file in "${SSH_LOG_FILES[@]}"; do
        truncate_file "$file"
    done

    while IFS= read -r -d '' file; do
        truncate_file "$file"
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

    if command -v journalctl >/dev/null 2>&1; then
        journalctl --rotate >/dev/null 2>&1 || true
        journalctl --vacuum-time=1s --vacuum-size=1K >/dev/null 2>&1 || true
        echo "  已尝试清理 systemd-journal（如有持久化日志）。"
    fi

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
                    -o -name ".lesshst" \
                \) \
                -print0 2>/dev/null
        )
    fi
fi


# ============================================================
# 刷新磁盘
# ============================================================

sync 2>/dev/null || true

if [ "$STOP_PANEL_DURING_CLEAN" = "1" ] && [ "$KEEP_PANEL_STOPPED" != "1" ]; then
    if ! restart_panel_with_recovery; then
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
