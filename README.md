# Klii it skidibi (เดิม Echo Siege Mars)
โค้ดเว็บเกมครบ 12 ด่าน พร้อมภาพ เสียงสังเคราะห์ และระบบติดตั้ง PWA

## เปิดเล่นบนเครื่อง
ใช้ Python 3 จากโฟลเดอร์โปรเจกต์
```sh
python3 -m http.server 8000 --directory dist
```
เปิด http://localhost:8000 ในเบราว์เซอร์

## ทดสอบ
ต้องมี Node.js
```sh
node test.mjs
```

## สร้าง Sprite ใหม่
ต้องมี Python และ Pillow
```sh
python3 -m pip install Pillow
python3 sprites.py
```

ไฟล์เกมทั้งหมดอยู่ใน dist สามารถนำขึ้น static hosting ที่รองรับ HTTPS ได้โดยตรง
ความคืบหน้าเกมบันทึกใน localStorage ของแต่ละเบราว์เซอร์
ไฟล์นี้ไม่มีข้อมูลเซฟผู้เล่นหรือข้อมูลบัญชีโฮสติ้ง
