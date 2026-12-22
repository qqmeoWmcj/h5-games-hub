#!/usr/bin/env bash
set -euo pipefail

# 用法：把游戏实机视频（.mp4/.mov/.webm）放入 _art_ref/videos/，然后运行：
#   bash _art_ref/extract_video_frames.sh
# 本脚本会用本机 ffmpeg 自动把每个视频抽成 1 张 3x3（9 帧）1920x1080 动作分解联系表 JPG，
# 让 Antigravity 只读 1 张图就能看懂完整动效、打击感与镜头节奏，比直接读视频省 95% 额度。

cd "$(dirname "$0")/.."
mkdir -p _art_ref/videos _art_ref/storyboards

FFMPEG="/opt/homebrew/bin/ffmpeg"
if [ ! -x "$FFMPEG" ]; then
  FFMPEG="$(command -v ffmpeg || true)"
fi
if [ -z "$FFMPEG" ]; then
  echo "未找到 ffmpeg，请先安装：brew install ffmpeg"
  exit 1
fi

shopt -s nullglob
VIDEOS=(_art_ref/videos/*.mp4 _art_ref/videos/*.mov _art_ref/videos/*.webm _art_ref/videos/*.mkv)
if [ ${#VIDEOS[@]} -eq 0 ]; then
  echo "请先把游戏实机视频（建议剪成 5~20 秒精华片段）放进 _art_ref/videos/ 再运行本脚本。"
  exit 0
fi

for vid in "${VIDEOS[@]}"; do
  base="$(basename "$vid")"
  name="${base%.*}"
  out="_art_ref/storyboards/${name}_3x3_board.jpg"

  # 获取视频时长（秒）
  dur=$("$FFMPEG" -i "$vid" 2>&1 | awk -F'[:, ]+' '/Duration:/ {print $4*3600 + $5*60 + $6; exit}')
  if [ -z "$dur" ]; then dur=10; fi

  # 均匀采样 9 帧拼成 3x3 网格（每格 640x360 -> 总尺寸 1920x1080）
  fps_val=$(python3 -c "d=max(1.0, float('$dur')); print(f'{9.0/d:.4f}')")
  "$FFMPEG" -y -i "$vid" \
    -vf "fps=${fps_val},scale=640:360:force_original_aspect_ratio=increase,crop=640:360,drawbox=x=8:y=8:w=96:h=30:color=black@0.75:t=fill,drawtext=text='%{pts\:hms}':x=14:y=15:fontsize=18:fontcolor=white,tile=3x3:padding=4:color=0x1e2438" \
    -frames:v 1 -q:v 3 "$out" >/dev/null 2>&1

  echo "[完成] $out"
done

ls -lh _art_ref/storyboards/
