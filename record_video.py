import os
import shutil
import subprocess
import time
from playwright.sync_api import sync_playwright

PROJ = r"C:\Users\ACER\.gemini\antigravity\scratch\livebook-tin-hoc"
FRAMES_DIR = os.path.join(PROJ, "output", "frames")
if os.path.exists(FRAMES_DIR):
    shutil.rmtree(FRAMES_DIR)
os.makedirs(FRAMES_DIR, exist_ok=True)
OUT_MP4 = os.path.join(PROJ, "output", "Bai1_Phan_cung_Phan_mem_Tin4.mp4")

FPS = 15
frame_idx = 0
cur_x, cur_y = 800.0, 450.0

CURSOR_SCRIPT = """
(() => {
  const c = document.createElement('div');
  c.id = 'demo-cursor';
  Object.assign(c.style, {
    position: 'fixed', width: '26px', height: '26px', borderRadius: '50%',
    border: '3px solid #ea580c', background: 'rgba(251, 146, 60, 0.38)',
    boxShadow: '0 0 14px rgba(234, 88, 12, 0.8)',
    pointerEvents: 'none', zIndex: '99999',
    transform: 'translate(-50%, -50%)', left: '800px', top: '450px',
    transition: 'transform 0.1s ease'
  });
  document.body.appendChild(c);
  document.addEventListener('mousemove', e => {
    c.style.left = e.clientX + 'px';
    c.style.top = e.clientY + 'px';
  });
  document.addEventListener('mousedown', () => {
    c.style.transform = 'translate(-50%, -50%) scale(1.45)';
    setTimeout(() => c.style.transform = 'translate(-50%, -50%) scale(1)', 180);
  });
})();
"""

def snap(page, count=1):
    global frame_idx
    for _ in range(count):
        path = os.path.join(FRAMES_DIR, f"f_{frame_idx:05d}.jpg")
        page.screenshot(path=path, type="jpeg", quality=92)
        frame_idx += 1

def hold(page, seconds):
    snap(page, max(1, int(round(seconds * FPS))))

def smooth_click(page, selector, hold_after=1.0):
    global cur_x, cur_y
    loc = page.locator(selector).first
    loc.scroll_into_view_if_needed()
    box = loc.bounding_box()
    if box:
        tx = box["x"] + box["width"] / 2
        ty = box["y"] + box["height"] / 2
        move_frames = 8
        for i in range(1, move_frames + 1):
            t = i / move_frames
            t_ease = t * t * (3 - 2 * t)
            nx = cur_x + (tx - cur_x) * t_ease
            ny = cur_y + (ty - cur_y) * t_ease
            page.mouse.move(nx, ny)
            snap(page, 1)
        cur_x, cur_y = tx, ty
        page.mouse.down()
        snap(page, 2)
        page.mouse.up()
    else:
        loc.click()
        snap(page, 2)
    hold(page, max(0.2, hold_after - 0.65))

def set_sub(page, text):
    page.evaluate(
        """(t) => {
          const sb = document.getElementById('subtitle-bar');
          sb.textContent = t;
          sb.classList.add('visible');
        }""",
        text,
    )

def main():
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(headless=True, channel="msedge")
        except Exception:
            browser = p.chromium.launch(headless=True, channel="chrome")
        context = browser.new_context(viewport={"width": 1600, "height": 900})
        page = context.new_page()
        page.goto("http://localhost:8788/", wait_until="networkidle")
        page.evaluate(CURSOR_SCRIPT)

        # Segment 1 (0s - 15.0s): Trang 5
        set_sub(page, "Bài 1: Phần cứng và phần mềm máy tính · Tình huống hai chiếc điện thoại")
        hold(page, 3.2)
        smooth_click(page, "#dad-dict-btn", 2.8)
        smooth_click(page, "#mom-missing-btn", 2.8)
        smooth_click(page, "#btn-install-dict", 3.0)
        smooth_click(page, "#mom-missing-btn", 3.2)

        # Segment 2 (15.0s - 29.2s): Trang 6
        smooth_click(page, 'button[data-page="p6"]', 1.4)
        set_sub(page, "Hoạt động 1: Phân biệt Phần cứng (có hình dạng) và Phần mềm (chạy bên trong)")
        hold(page, 3.2)
        smooth_click(page, 'button:has-text("Xếp mẫu")', 4.8)
        smooth_click(page, '#scene-p6 button:has-text("C. Chương trình luyện tập")', 4.8)

        # Segment 3 (29.2s - 43.8s): Trang 7
        smooth_click(page, 'button[data-page="p7"]', 1.4)
        set_sub(page, "Hoạt động 2: Thí nghiệm mối quan hệ giữa Ống kính và Ứng dụng chụp ảnh")
        hold(page, 3.2)
        smooth_click(page, "#btn-shoot", 2.4)
        smooth_click(page, "#btn-sw", 3.2)
        smooth_click(page, "#btn-shoot", 4.4)

        # Segment 4 (43.8s - 53.0s): Tổng kết
        set_sub(page, "Ghi nhớ: Máy tính cần cả phần cứng và phần mềm để hoạt động!")
        hold(page, 2.4)
        smooth_click(page, '#scene-p7 button:has-text("C. Cả phần cứng và phần mềm")', 6.8)

        context.close()
        browser.close()

    print(f"Captured {frame_idx} frames ({frame_idx/FPS:.2f}s)")

    v1 = os.path.join(PROJ, "assets", "audio", "v1_intro.mp3")
    v2 = os.path.join(PROJ, "assets", "audio", "v2_hw_sw.mp3")
    v3 = os.path.join(PROJ, "assets", "audio", "v3_relation.mp3")
    v4 = os.path.join(PROJ, "assets", "audio", "v4_summary.mp3")

    filter_complex = (
        "[1:a]adelay=300|300[a1];"
        "[2:a]adelay=15200|15200[a2];"
        "[3:a]adelay=29400|29400[a3];"
        "[4:a]adelay=44000|44000[a4];"
        "[a1][a2][a3][a4]amix=inputs=4:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]"
    )

    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", os.path.join(FRAMES_DIR, "f_%05d.jpg"),
        "-i", v1, "-i", v2, "-i", v3, "-i", v4,
        "-filter_complex", filter_complex,
        "-map", "0:v", "-map", "[aout]",
        "-r", "30",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
        "-c:a", "aac", "-b:a", "192k",
        "-shortest",
        OUT_MP4,
    ]
    subprocess.run(cmd, check=True)
    shutil.rmtree(FRAMES_DIR, ignore_errors=True)
    print("DONE MP4:", OUT_MP4)

if __name__ == "__main__":
    main()
