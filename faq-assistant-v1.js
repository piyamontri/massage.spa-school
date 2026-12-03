// Example-based Thai FAQ retrieval. Answers always come from the FAQ records.
const examples = {
  'offered-courses': ['เปิดสอนอะไรบ้าง', 'เรียนอะไรได้บ้าง', 'มีหลักสูตร', 'มีคอร์สอะไร', 'สอนนวดแบบไหน'],
  beginner: ['ไม่เคยนวด', 'ไม่มีพื้นฐาน', 'มือใหม่', 'ไม่มีประสบการณ์', 'เริ่มจากศูนย์'],
  'training-hours': ['กี่ชั่วโมง', 'ใช้เวลาเรียนนานแค่ไหน', 'เรียนนานไหม', 'ใช้เวลาเรียนเท่าไหร่', 'ระยะเวลาเรียน'],
  schedule: ['ตารางเรียน', 'เปิดเรียนวันไหน', 'เรียนวันไหน', 'เริ่มเรียนกี่โมง', 'รอบถัดไป', 'วันเสาร์', 'วันอาทิตย์', 'กี่วัน'],
  'flexible-schedule': ['เลือกเวลาเรียน', 'เลือกวันเรียน', 'จัดตารางเอง', 'เรียนเฉพาะวัน', 'เลือกเวลาได้'],
  'single-fee': ['ค่าเรียน', 'ราคาเท่าไหร่', 'ราคาเท่าไร', 'แพงไหม', 'เรียนกี่บาท', 'คอร์สละกี่บาท', 'ราคาเรียน', 'ค่าใช้จ่าย'],
  package: ['แพ็กเกจ', 'แพ็คเกจ', 'แพกเกจ', 'สามหลักสูตร', '3หลักสูตร', 'สามคอร์ส', '3คอร์ส', 'เรียนทั้งสาม', 'ลงครบทุกคอร์ส', '15000'],
  'extra-promotion': ['โปรโมชั่น', 'โปรโมชัน', 'ส่วนลด', 'ลดราคา', 'มีโปร'],
  installments: ['แบ่งจ่าย', 'ผ่อนจ่าย', 'ผ่อนชำระ', 'แบ่งชำระ', 'จ่ายเป็นงวด', 'จ่ายทีละงวด', 'จ่ายมัดจำ'],
  'fees-included': ['รวมอุปกรณ์', 'รวมค่าอุปกรณ์', 'ต้องซื้ออุปกรณ์', 'ค่าอุปกรณ์', 'ค่าเรียนรวมอะไร', 'รวมเอกสาร'],
  documents: ['เตรียมเอกสาร', 'เอกสารสมัคร', 'ใช้เอกสาร', 'ใช้หลักฐานอะไร', 'ใช้อะไรสมัคร', 'สมัครต้องใช้อะไร', 'สำเนาบัตร'],
  'apply-facebook': ['สมัครยังไง', 'สมัครอย่างไร', 'สมัครทางไหน', 'วิธีสมัคร', 'สมัครผ่าน', 'สมัครออนไลน์', 'สมัครได้ที่ไหน', 'สมัครเรียนได้ไหม', 'ติดต่อสมัคร', 'สนใจสมัคร', 'facebook', 'เฟซบุ๊ก'],
  'advance-booking': ['จองรอบ', 'จองล่วงหน้า', 'จองที่นั่ง', 'เหลือที่นั่ง', 'ปิดรับสมัคร'],
  'admission-eligibility': ['อายุ', 'คุณสมบัติผู้สมัคร', 'วุฒิการศึกษา', 'อายุต่ำกว่า', 'คุณสมบัติการสมัคร'],
  reschedule: ['ยกเลิก', 'เลื่อนรอบ', 'เปลี่ยนรอบ', 'คืนเงิน', 'โอนสิทธิ์'],
  certificate: ['ใบประกาศ', 'วุฒิบัตร', 'ได้ใบรับรอง', 'จบแล้วได้ใบอะไร', 'ใบเซอร์', 'มีใบจบ'],
  assessment: ['ต้องสอบ', 'สอบผ่าน', 'ประเมิน', 'เกณฑ์จบ', 'สอบข้อเขียน', 'สอบปฏิบัติ'],
  'provider-registration': ['สพส14', 'สบส14', 'ใบผู้ให้บริการ', 'ขึ้นทะเบียนผู้ให้บริการ', 'ขึ้นทะเบียนหมอนวด', 'ใบอนุญาตหมอนวด'],
  'school-registration-assistance': ['โรงเรียนช่วยขึ้นทะเบียน', 'ช่วยยื่น', 'ช่วยดำเนินการขึ้นทะเบียน', 'ยื่นให้', 'เอกสารขึ้นทะเบียน', 'esta2'],
  'certificate-for-work': ['ใช้สมัครงาน', 'ทำงานได้ไหม', 'ประกอบอาชีพ', 'สมัครงานนวด', 'ใช้ทำงาน']
};

function normalize(value) {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[๐-๙]/g, digit => String(digit.charCodeAt(0) - 0x0e50))
    .replace(/เท่าไหร่/g, 'เท่าไร')
    .replace(/[^\p{L}\p{M}\p{N}]/gu, '');
}

function grams(value) {
  const parts = new Set();
  for (let index = 0; index + 2 < value.length; index++) {
    parts.add(value.slice(index, index + 3));
  }
  return parts;
}

function score(query, queryGrams, example) {
  const phrase = normalize(example);
  if (phrase === query) return 2;
  if (query.includes(phrase)) return 1 + Math.min(phrase.length, 20) / 25;
  if (phrase.length < 6) return 0;
  const sample = grams(phrase);
  let shared = 0;
  for (const gram of sample) {
    if (queryGrams.has(gram)) shared++;
  }
  return 2 * shared / (sample.size + queryGrams.size);
}

export function findAnswers(question, records) {
  const query = normalize(question)
    .replace(/^(สวัสดี|ขอถามหน่อย|สอบถามหน่อย|อยากทราบว่า)+/, '')
    .replace(/(ครับ|ค่ะ|คะ|จ้า)+$/, '');
  if (query.length < 3) return [];

  const queryGrams = grams(query);
  const matches = records.map(record => ({
    record,
    score: Math.max(...[record.question, ...(examples[record.id] || [])]
      .map(example => score(query, queryGrams, example)))
  })).filter(result => result.score >= .64)
    .sort((first, second) => second.score - first.score);
  const specificFeeTopics = ['package', 'extra-promotion', 'installments', 'fees-included'];
  const hasSpecificFeeTopic = matches.some(result =>
    result.score >= 1 && specificFeeTopics.includes(result.record.id));
  const ranked = hasSpecificFeeTopic
    ? matches.filter(result => result.record.id !== 'single-fee')
    : matches;
  if (!ranked.length) return [];

  const [best, related] = ranked;
  return related && related.score >= Math.max(1.36, best.score - .25)
    ? [best.record, related.record]
    : [best.record];
}
