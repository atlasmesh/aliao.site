#!/usr/bin/env bash
#
# 宝塔 Linux 日志一键清理
# 适用于 BT Panel / CentOS / Rocky / AlmaLinux / Debian / Ubuntu
#
# 特点：
#   1. 不备份
#   2. 当前日志使用 truncate 清空，不直接 rm，避免服务仍持有旧文件句柄
#   3. 删除历史轮转/压缩日志
#   4. 自动跳过不存在的目录
#   5. 不删除网站文件、数据库文件、配置文件
#   6. 默认清理宝塔 default.db 中的日志表（如需保留可设 0 关闭）
#
# 建议以 root 执行
#

set -u
set -o pipefail

# ============================================================
# 基础配置
# ============================================================

BT_ROOT="/www"
WWW_LOGS="/www/wwwlogs"
PANEL_LOGS="/www/server/panel/logs"
PANEL_REQUEST_LOGS="$PANEL_LOGS/request"
PANEL_DB="/www/server/panel/data/default.db"
CRON_LOGS="/www/server/cron"
CLEAN_PANEL_DB_LOGS="${CLEAN_PANEL_DB_LOGS:-1}"
STOP_PANEL_DURING_CLEAN="${STOP_PANEL_DURING_CLEAN:-0}"
VERBOSE="${VERBOSE:-0}"

TOTAL_FILES=0

echo
echo "============================================================"
echo " 宝塔日志一键清理"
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

truncate_file() {

    local file="$1"
    local size

    [ -f "$file" ] || return 0
    [ -L "$file" ] && return 0

    size=$(stat -c %s "$file" 2>/dev/null || echo 0)

    if [ "$size" -gt 0 ]; then
        if [ "$VERBOSE" = "1" ]; then
            printf "  清空 %-70s %s\n" "$file" "$(numfmt --to=iec "$size" 2>/dev/null || echo "${size}B")"
        fi
        truncate -s 0 "$file" 2>/dev/null || true
        TOTAL_FILES=$((TOTAL_FILES + 1))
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

    if command -v systemctl >/dev/null 2>&1; then
        systemctl "$action" bt >/dev/null 2>&1 || systemctl "$action" btpanel >/dev/null 2>&1 || true
    elif [ -x /etc/init.d/bt ]; then
        /etc/init.d/bt "$action" >/dev/null 2>&1 || true
    fi
}

sqlite3_has_table() {

    local db="$1"
    local table="$2"

    [ -f "$db" ] || return 1
    sqlite3 "$db" "SELECT name FROM sqlite_master WHERE type='table' AND name='${table}' LIMIT 1;" 2>/dev/null | grep -qx "$table"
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

    while IFS= read -r -d '' file; do
        truncate_file "$file"
    done < <(
        find "$PANEL_LOGS" \
        -maxdepth 1 \
        -type f \
        ! -name "*.db" \
        ! -name "*.sqlite" \
        ! -name "*.sqlite3" \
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

        #
        # 清理历史归档文件（有些文件以数字或时间戳命名）
        #
        while IFS= read -r -d '' file; do
            delete_file "$file"
        done < <(
            find "$PANEL_REQUEST_LOGS" \
            -type f \
            \( \
                -name "*.gz" \
                -o -name "*.zip" \
                -o -name "*.log.[0-9]*" \
                -o -name "*.log-*" \
                -o -name "*.bak" \
            \) \
            -print0 2>/dev/null
        )

        find "$PANEL_REQUEST_LOGS" \
            -mindepth 1 \
            -type d \
            -empty \
            -delete 2>/dev/null || true
    fi

    #
    # 登录/操作日志也可能写到默认 SQLite 数据库 default.db
    # 默认按 CLEAN_PANEL_DB_LOGS=1 清理，若需保留可改为 0。
    #
    if [ "$CLEAN_PANEL_DB_LOGS" = "1" ]; then
        if command -v sqlite3 >/dev/null 2>&1; then
            if [ -f "$PANEL_DB" ]; then
                sqlite3_clean_matching_tables "$PANEL_DB"
                for table in logs log login login_log login_logs op_log operation_log request_logs; do
                    sqlite3_clean_table "$PANEL_DB" "$table"
                done
            else
                echo "  未发现 $PANEL_DB"
            fi
        else
            echo "  未检测到 sqlite3，跳过数据库日志清理。"
        fi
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

section "[8/8] 清理 Docker 容器日志"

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
# 刷新磁盘
# ============================================================

sync 2>/dev/null || true

if [ "$STOP_PANEL_DURING_CLEAN" = "1" ]; then
    toggle_panel_service start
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
