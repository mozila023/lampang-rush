# Lampang Rush V8

[เล่นบนเว็บ](https://mozila023.github.io/lampang-rush/?v=8)

![จุดออกตัว V8](city-v8.png)

![ดริฟต์ในย่านกาดกองต้า](drift-v8.png)

[ตรวจมุมล้อ KHELÂNG GT ตอนจอดและเลี้ยว](wheels-v8.png)

ในโหมด WebGL รถผู้เล่น 3 รุ่นและคู่แข่ง 4 คันใช้โมเดลแบบละเอียดหลังโหลดเสร็จ ระหว่างโหลดหรือหากเปิดไฟล์ .bin ไม่ได้ เกมจะแสดงรถแบบเบาแทน โหมด Canvas ใช้ภาพรถแบบเดิม แนะนำให้เปิดผ่าน GitHub Pages หรือเว็บเซิร์ฟเวอร์ในเครื่อง

สนามแรกวิ่ง 2 รอบ รอบละประมาณ 900 เมตร อิงแนวถนน จุดข้ามแม่น้ำวัง และข้อมูลอาคารในย่านกาดกองต้า มีการขยายถนนและปรับโค้งเพื่อเล่นเกม รูปแบบสะพาน หน้าร้าน ความสูงและตำแหน่งของอาคารบางส่วนเป็นการจำลอง สนามอื่นอีก 12 แห่งยังใช้เส้นทางสมมติ

ข้อมูลแผนที่ใน [wang-data.js](wang-data.js) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) เผยแพร่ภายใต้ [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ตัดขอบเขต แปลงพิกัด และลดจำนวนจุดเพื่อใช้ในเกม

- ขับจี้ท้ายคู่แข่งที่กำลังวิ่งในระยะ 5–27 เมตรเพื่อสะสมไนโตรเพิ่ม
- ดริฟต์ต่อเนื่อง 8 เมตร ปล่อยปุ่มดริฟต์ แล้วกด NITRO ค้างภายใน 1.45 วินาที เมื่อมีไนโตรอย่างน้อย 15% จะเปิด OVERDRIVE ได้นานสูงสุด 1.12 วินาที
- รัน `node check.cjs` เพื่อจำลองรถ 3 รุ่น × 13 สนาม × 2 สภาพอากาศ

### Asset credits

- [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) by Eric Chadwick of Darmstadt Graphics Group GmbH (2024), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). © 2015 Khronos Group, Khronos logo. © 2017 Khronos Group, 3D Commerce logo. Exterior adapted for KHELÂNG GT with compressed geometry, simplified materials, rotating wheels and custom aero kit. No endorsement implied.
- Mint [Asian Shophouse Row](https://mint.gg/free-3d-models/asian-shophouse-row) and [Thai Temple](https://mint.gg/free-3d-models/thai-temple), [CC0](https://creativecommons.org/publicdomain/zero/1.0/), compressed meshes and base-color textures.


- Mint [Blue Rally Hatchback](https://mint.gg/free-3d-models/blue-rally-hatchback), [1990s Tuner Coupe](https://mint.gg/free-3d-models/1990s-tuner-coupe), [GT Race Car](https://mint.gg/free-3d-models/gt-race-car), [Widebody Supercar](https://mint.gg/free-3d-models/widebody-supercar), [Thai Stilt House](https://mint.gg/free-3d-models/thai-stilt-house), [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Compressed geometry and textures. Custom wheels, lighting and trim.

## ชิงแชมป์ลำปาง

เลือก **ชิงแชมป์ 13 สนาม** เพื่อไล่เก็บคะแนนจากเมืองลำปางถึงเมืองปาน สภาพอากาศประจำสนามกำหนดไว้ล่วงหน้า ดูได้ในตารางแข่งก่อนออกตัว

- อันดับ 1 ถึง 5 ได้ 10, 7, 5, 3 และ 1 แต้มตามลำดับ หากแต้มรวมเท่ากัน จะเทียบจำนวนครั้งที่ได้อันดับ 1 แล้วจึงเทียบอันดับถัดไป ถ้ายังเสมอจะเทียบผลสนามล่าสุด
- ผลแต่ละสนามบันทึกในเบราว์เซอร์อัตโนมัติ ถ้าปิดเกมกลางสนาม ให้กลับมาเริ่มสนามนั้นใหม่ ข้อมูลไม่ย้ายข้ามเครื่อง
- เปิดโหมดแข่งเดี่ยวเพื่อซ้อมโดยไม่เปลี่ยนคะแนนฤดูกาล

## เลือกรถ

แตะชื่อรถที่หน้าหลักหรือหน้าชิงแชมป์เพื่อเปลี่ยนรถได้ฟรีก่อนแข่งทุกสนาม

| รถ | จุดเด่น | กำลัง | มวล |
|---|---|---:|---:|
| KHELÂNG GT | ขับสมดุล | 229 kW | 1,410 กก. |
| WANG R | เกาะถนนเปียก ออกตัวไว | 192 kW | 1,240 กก. |
| THOEN V8 | เร่งแซงบนทางตรง | 354 kW | 1,660 กก. |

## วิธีเล่น

- ในโหมดแข่งเดี่ยว เลือกสนามและแตะปุ่มสภาพอากาศที่มุมขวาบนเพื่อสลับแดดกับฝน เวลาและอันดับดีที่สุดแยกตามสภาพอากาศในเบราว์เซอร์นี้
- รถเร่งเอง ใช้ลูกศรซ้ายและขวาเพื่อเลี้ยว แตะเบรกก่อนเข้าโค้ง ถนนเปียกต้องเผื่อระยะมากขึ้น
- กดดริฟต์พร้อมเลี้ยวเมื่อความเร็วสูงกว่า 44 กม./ชม. ไถลต่อเนื่องเกิน 4 เมตรเพื่อเติมไนโตร ปล่อยเบรกมือให้รถตั้งตรงก่อนกด NITRO
- มินิแมปแสดงทางข้างหน้า 240 เมตร ลูกศรเหลืองคือรถคุณ จุดแดงคือคู่แข่ง
- บนคอมพิวเตอร์ใช้ลูกศรซ้ายขวาเพื่อเลี้ยว ลูกศรลงเพื่อเบรก Shift หรือ H สำหรับดริฟต์ Space สำหรับไนโตร และ Esc เพื่อพัก

เปิด index.html หรือให้บริการไฟล์ทั้งหมดจากโฟลเดอร์เดียวกันผ่าน HTTP ระบบใช้ WebGL และมีโหมด Canvas สำรอง

Three.js is distributed under the MIT license. See LICENSE.txt for the library's license.
