import os
import subprocess
import urllib.parse
import urllib.request

BASE_DIR = "/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey"
RAW_AUDIO = "/tmp/naiwa_cc0_raw"
BGM_OUT = os.path.join(BASE_DIR, "public/audio/bgm")
SFX_OUT = os.path.join(BASE_DIR, "public/audio/sfx")
VOICE_OUT = os.path.join(BASE_DIR, "public/audio/voice")
os.makedirs(RAW_AUDIO, exist_ok=True)
os.makedirs(BGM_OUT, exist_ok=True)
os.makedirs(SFX_OUT, exist_ok=True)
os.makedirs(VOICE_OUT, exist_ok=True)

def dl(repo: str, path: str, local_name: str) -> str:
    quoted = "/".join(urllib.parse.quote(seg) for seg in path.split("/"))
    url = f"https://raw.githubusercontent.com/zuujis-cc0/{repo}/main/{quoted}"
    out_p = os.path.join(RAW_AUDIO, local_name)
    if not os.path.exists(out_p) or os.path.getsize(out_p) == 0:
        print(f"Downloading {repo}/{path} -> {local_name}", flush=True)
        urllib.request.urlretrieve(url, out_p)
    return out_p

def run_ffmpeg(cmd: list[str]):
    res = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"] + cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed: {' '.join(cmd)}\n{res.stderr}")

def process_bgm(src: str, dst: str, target_dur: float):
    # Trim silence, cut clean phrase up to target_dur, fade edges slightly, loudnorm to -16 LUFS
    af = (
        f"silenceremove=start_periods=1:start_threshold=-55dB,"
        f"atrim=0:{target_dur},"
        f"afade=t=in:st=0:d=0.08,"
        f"afade=t=out:st={max(1.0, target_dur - 0.12)}:d=0.12,"
        f"loudnorm=I=-16:TP=-1.5:LRA=11"
    )
    run_ffmpeg(["-i", src, "-vn", "-af", af, "-c:a", "libmp3lame", "-b:a", "128k", "-ar", "44100", dst])

def process_sfx(src: str, dst: str, max_dur: float, extra_af: str = ""):
    filters = ["silenceremove=start_periods=1:start_threshold=-50dB"]
    if extra_af:
        filters.append(extra_af)
    filters.append(f"atrim=0:{max_dur}")
    filters.append(f"afade=t=out:st={max(0.05, max_dur - 0.04)}:d=0.04")
    filters.append("loudnorm=I=-14:TP=-1.2:LRA=11")
    run_ffmpeg(["-i", src, "-vn", "-af", ",".join(filters), "-c:a", "libmp3lame", "-b:a", "112k", "-ac", "1", "-ar", "44100", dst])

def main():
    # 1. BGM (CC0 1.0 real instrumentals from zuujis-cc0 OpenGameArt mirrors)
    sunny_src = dl("opengameart-music-5", "happy-town/happytown_0.mp3", "sunny_raw.mp3")
    boss_src = dl("opengameart-music-9", "urban-boss-battle/urban_boss_battle_bpm135.mp3", "boss_raw.mp3")
    process_bgm(sunny_src, os.path.join(BGM_OUT, "sunny_bay.mp3"), 48.0)
    process_bgm(boss_src, os.path.join(BGM_OUT, "boss_jiahao.mp3"), 52.0)

    # 2. SFX (20 real CC0 recordings & retro/foley clips processed by FFmpeg)
    sfx_specs = [
        ("jump.mp3", "opengameart-sound-effect-4", "pond-pals-sfx-pack/pond_pals_sfx_pack/Pond Pals SFX Pack/sfx/sfx_player_jump.wav", 0.38, ""),
        ("double_jump.mp3", "opengameart-sound-effect-4", "pond-pals-sfx-pack/pond_pals_sfx_pack/Pond Pals SFX Pack/sfx/sfx_nest_egg_jump.wav", 0.42, "asetrate=44100*1.16,aresample=44100"),
        ("land.mp3", "opengameart-sound-effect-3", "dog-o-sfx/dog-o-sfx/Dog-O SFX/thud.flac", 0.25, "lowpass=f=1800"),
        ("spring.mp3", "opengameart-sound-effect", "boings/bing_01_0.mp3", 0.55, ""),
        ("pound_impact.mp3", "opengameart-sound-effect", "150-combat-sound-effects/150gameeffectsounds/01_combat_melee/impact_punch_heavy_000_48kHz_16bit_0.65s_8fb58ba7_s02.wav", 0.65, ""),
        ("coin.mp3", "opengameart-sound-effect-3", "chiptune-sfx-pack/coin_1.wav", 0.40, ""),
        ("star.mp3", "opengameart-sound-effect-4", "pond-pals-sfx-pack/pond_pals_sfx_pack/Pond Pals SFX Pack/sfx/sfx_player_pickup_1up.wav", 1.15, ""),
        ("crate_break.mp3", "opengameart-sound-effect-9", "100-cc0-sfx-2/sfx_100_v2/sfx100v2_wood_hit_01.ogg", 0.45, ""),
        ("grass_rustle.mp3", "opengameart-sound-effect-9", "100-cc0-sfx-2/sfx_100_v2/sfx100v2_footstep_01.ogg", 0.28, "highpass=f=450"),
        ("inhale_loop.mp3", "opengameart-sound-effect-9", "100-cc0-sfx-2/sfx_100_v2/sfx100v2_air_01.ogg", 0.90, ""),
        ("spit_star.mp3", "opengameart-sound-effect", "a-slide-pop-sound/slidepop_0.mp3", 0.45, ""),
        ("transform.mp3", "opengameart-sound-effect-6", "various-sound-effects-0/snd_getpowerup.wav", 0.95, ""),
        ("fire_burst.mp3", "opengameart-sound-effect", "150-combat-sound-effects/150gameeffectsounds/04_magic_spells/Fire Spell Impact 1_s06.wav", 0.75, ""),
        ("bubble_pop.mp3", "opengameart-sound-effect-4", "pop-sounds-0/pop2.wav", 0.30, ""),
        ("slap_hit.mp3", "opengameart-sound-effect", "150-combat-sound-effects/150gameeffectsounds/01_combat_melee/Impact_01_s01.wav", 0.35, ""),
        ("parry_duang.mp3", "opengameart-sound-effect", "150-combat-sound-effects/150gameeffectsounds/04_magic_spells/EMP_01_s01.wav", 0.75, ""),
        ("hurt.mp3", "opengameart-sound-effect-3", "hurt-sound-effects/hurt_01_0.mp3", 0.45, ""),
        ("vending_shoot.mp3", "opengameart-sound-effect", "boost-or-launch-or-thruster-sound-effect/boost_0.mp3", 0.45, ""),
        ("boss_slam.mp3", "opengameart-sound-effect", "150-combat-sound-effects/150gameeffectsounds/03_explosions_destruction/BlastImpact_01_s01.wav", 0.85, ""),
        ("victory_fanfare.mp3", "opengameart-sound-effect-6", "victory-6/win-176035.mp3", 2.40, ""),
    ]
    for out_name, repo, rel_path, dur, af in sfx_specs:
        src = dl(repo, rel_path, out_name.replace(".mp3", "_raw" + os.path.splitext(rel_path)[1]))
        process_sfx(src, os.path.join(SFX_OUT, out_name), dur, af)

    # 3. 5 Chinese boss voice lines via gemini-3.8-flash-tts + ffmpeg MP3
    voices = [
        ("jiahao_intro.mp3", "雷霆嘉豪王降临！准备见证顶级优雅操作！", "cocky charismatic comedy anime boss"),
        ("jiahao_card.mp3", "我要验牌！接好这记王炸！", "dramatic playful shout"),
        ("jiahao_milk.mp3", "不烧心！再来一口永久保质期野生狗奶！", "excited comedic boast"),
        ("jiahao_galaxy.mp3", "你已急哭！感受银河托举的压迫感吧！", "over-the-top dramatic villain"),
        ("jiahao_defeat.mp3", "哎呀！我的紫金墨镜和冲天发胶全炸啦！", "funny panicked defeated shriek"),
    ]
    for v_name, text, style in voices:
        wav_tmp = os.path.join(RAW_AUDIO, v_name.replace(".mp3", ".wav"))
        out_mp3 = os.path.join(VOICE_OUT, v_name)
        if not os.path.exists(out_mp3):
            print(f"Synthesizing TTS {v_name}...", flush=True)
            subprocess.run(
                ["gemini-api", "tts", text, "--voice", "Puck", "--style", style, "--language", "zh-CN", "--out", wav_tmp],
                check=True,
            )
            run_ffmpeg(["-i", wav_tmp, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-14:TP=-1.2:LRA=11", "-c:a", "libmp3lame", "-b:a", "112k", "-ac", "1", "-ar", "44100", out_mp3])

    print("ALL REAL AUDIO ASSETS READY!")

if __name__ == "__main__":
    main()
