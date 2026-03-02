import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ──────────────────────────────
  // 1. Admin
  // ──────────────────────────────
  const adminHash = await bcrypt.hash('admin1234!', 12)
  const admin = await prisma.user.upsert({
    where: { studentId: 'admin' },
    update: {},
    create: { studentId: 'admin', name: '관리자', passwordHash: adminHash, role: 'admin', isActive: true },
  })
  console.log(`✅ Admin: ${admin.studentId}`)

  // ──────────────────────────────
  // 2. Instructors (교수자 2명)
  // ──────────────────────────────
  const instrHash = await bcrypt.hash('prof1234!', 12)
  const instructor1 = await prisma.user.upsert({
    where: { studentId: 'prof001' },
    update: {},
    create: { studentId: 'prof001', name: '김교수', passwordHash: instrHash, role: 'instructor', isActive: true },
  })
  const instructor2 = await prisma.user.upsert({
    where: { studentId: 'prof002' },
    update: {},
    create: { studentId: 'prof002', name: '이교수', passwordHash: instrHash, role: 'instructor', isActive: true },
  })
  console.log(`✅ Instructors: ${instructor1.name}, ${instructor2.name}`)

  // ──────────────────────────────
  // 3. Students (학생 10명)
  // ──────────────────────────────
  const studentData = [
    { studentId: '20240001', name: '김민준' },
    { studentId: '20240002', name: '이서연' },
    { studentId: '20240003', name: '박도현' },
    { studentId: '20240004', name: '최지우' },
    { studentId: '20240005', name: '정서은' },
    { studentId: '20240006', name: '강현우' },
    { studentId: '20240007', name: '윤수아' },
    { studentId: '20240008', name: '임준혁' },
    { studentId: '20240009', name: '한지민' },
    { studentId: '20240010', name: '오승준' },
  ]
  const stuHash = await bcrypt.hash('student1234!', 10)
  const students = []
  for (const s of studentData) {
    const student = await prisma.user.upsert({
      where: { studentId: s.studentId },
      update: {},
      create: { studentId: s.studentId, name: s.name, passwordHash: stuHash, role: 'student', isActive: true },
    })
    students.push(student)
    console.log(`  👤 ${student.name} (${student.studentId})`)
  }

  // ──────────────────────────────
  // 4. Sessions (수업별 세션)
  //    김교수 → session-seed-1, session-seed-2
  //    이교수 → session-seed-3
  // ──────────────────────────────
  const session1 = await prisma.session.upsert({
    where: { id: 'session-seed-1' },
    update: { title: '2026-1학기 PBL 1차', createdBy: instructor1.id },
    create: { id: 'session-seed-1', title: '2026-1학기 PBL 1차', description: '의료 시스템 문제 해결 프로젝트', createdBy: instructor1.id },
  })
  const session2 = await prisma.session.upsert({
    where: { id: 'session-seed-2' },
    update: { title: '2026-1학기 PBL 2차', createdBy: instructor1.id },
    create: { id: 'session-seed-2', title: '2026-1학기 PBL 2차', description: '환경 지속가능성 탐구 프로젝트', createdBy: instructor1.id },
  })
  const session3 = await prisma.session.upsert({
    where: { id: 'session-seed-3' },
    update: { title: '2026-1학기 캡스톤 PBL', createdBy: instructor2.id },
    create: { id: 'session-seed-3', title: '2026-1학기 캡스톤 PBL', description: '스마트 헬스케어 프로젝트', createdBy: instructor2.id },
  })
  console.log(`✅ Sessions: ${session1.title}, ${session2.title}, ${session3.title}`)

  // ──────────────────────────────
  // 5. Enrollments
  //    session1,2 → students 1~6 (김교수 수업)
  //    session3   → students 5~10 (이교수 수업, 5~6은 두 수업 중복 수강)
  // ──────────────────────────────
  const enrollData = [
    // 김교수 수업 (1차, 2차) — students[0..5]
    ...students.slice(0, 6).flatMap((s) => [
      { sessionId: session1.id, userId: s.id },
      { sessionId: session2.id, userId: s.id },
    ]),
    // 이교수 수업 — students[4..9]
    ...students.slice(4, 10).map((s) => ({ sessionId: session3.id, userId: s.id })),
  ]
  for (const e of enrollData) {
    await prisma.sessionEnrollment.upsert({
      where: { sessionId_userId: { sessionId: e.sessionId, userId: e.userId } },
      update: {},
      create: e,
    })
  }
  console.log(`✅ Enrollments: session1·2 → 학생1~6, session3 → 학생5~10`)

  // ──────────────────────────────
  // 6. Sample PBL Charts
  // ──────────────────────────────
  const pblSamples = [
    {
      sessionId: session1.id, userId: students[0].id,
      hypotheses: '의료 접근성 문제는 디지털 헬스케어로 해결 가능하다.',
      facts: '농촌 지역 의료 시설 부족, 원격 진료 기술 발전 중',
      learningIssues: '원격 진료의 법적 한계, 보험 적용 범위',
      actionPlan: '국내외 원격진료 사례 조사 및 비교 분석',
    },
    {
      sessionId: session1.id, userId: students[1].id,
      hypotheses: '병원 예약 시스템 개선으로 대기 시간을 50% 줄일 수 있다.',
      facts: '평균 대기 시간 2시간, AI 예약 시스템 도입 사례 존재',
      learningIssues: 'AI 예약 알고리즘, 환자 데이터 보호',
      actionPlan: '스마트 병원 시스템 벤치마킹',
    },
    {
      sessionId: session3.id, userId: students[4].id,
      hypotheses: '웨어러블 기기로 만성질환 조기 발견이 가능하다.',
      facts: '스마트워치 심전도 기능, FDA 승인 사례',
      learningIssues: '데이터 정확도, 의료 규제',
      actionPlan: '웨어러블 헬스케어 시장 조사',
    },
  ]
  for (const p of pblSamples) {
    await prisma.pblChart.upsert({
      where: { sessionId_userId: { sessionId: p.sessionId, userId: p.userId } },
      update: {},
      create: p,
    })
  }
  console.log('✅ PBL Charts seeded')

  // ──────────────────────────────
  // 7. Sample KWL
  // ──────────────────────────────
  const kwlSamples = [
    {
      sessionId: session1.id, userId: students[0].id,
      know: '기본적인 의료 시스템 구조와 1차·2차·3차 병원 분류',
      wantToKnow: '원격 진료가 실제로 얼마나 효과적인지 데이터',
      learned: '원격 진료는 경증 질환에 효과적이나 중증은 한계 있음',
    },
    {
      sessionId: session1.id, userId: students[1].id,
      know: '병원 예약 시스템의 기본 흐름',
      wantToKnow: 'AI가 예약 최적화에 어떻게 활용되는가',
      learned: '머신러닝 기반 수요 예측으로 대기 시간 30% 감소 사례 확인',
    },
    {
      sessionId: session3.id, userId: students[4].id,
      know: '스마트워치 기본 센서 종류',
      wantToKnow: '의료용 웨어러블과 일반 웨어러블의 차이',
      learned: 'FDA Class II 인증 기준과 임상 검증 절차',
    },
  ]
  for (const k of kwlSamples) {
    await prisma.reflectionKWL.upsert({
      where: { sessionId_userId: { sessionId: k.sessionId, userId: k.userId } },
      update: {},
      create: k,
    })
  }
  console.log('✅ KWL Reflections seeded')

  // ──────────────────────────────
  // 8. Sample Questions & Answers
  // ──────────────────────────────
  await prisma.question.upsert({
    where: { id: 'q-seed-1' },
    update: {},
    create: {
      id: 'q-seed-1',
      sessionId: session1.id,
      userId: students[0].id,
      title: '원격 진료와 대면 진료의 효과 차이는?',
      body: '경증 질환 기준으로 원격 진료와 대면 진료의 치료 결과에 유의미한 차이가 있나요?',
      visibility: 'public',
    },
  })
  await prisma.question.upsert({
    where: { id: 'q-seed-2' },
    update: {},
    create: {
      id: 'q-seed-2',
      sessionId: session1.id,
      userId: students[1].id,
      title: '보험 적용이 안 되는 원격 진료 비용은?',
      body: '현재 건강보험 미적용 원격 진료 항목은 어떤 것들이 있나요?',
      visibility: 'private',
    },
  })
  await prisma.question.upsert({
    where: { id: 'q-seed-3' },
    update: {},
    create: {
      id: 'q-seed-3',
      sessionId: session3.id,
      userId: students[4].id,
      title: '웨어러블 데이터의 의료 활용 법적 근거는?',
      body: '환자가 착용한 웨어러블 기기 데이터를 진료에 활용할 때 법적 근거가 있나요?',
      visibility: 'public',
    },
  })

  // 답변 (교수자가 답변)
  const q1 = await prisma.question.findUnique({ where: { id: 'q-seed-1' } })
  if (q1) {
    await prisma.answer.upsert({
      where: { questionId: 'q-seed-1' },
      update: {},
      create: {
        questionId: 'q-seed-1',
        userId: instructor1.id,
        body: '연구에 따르면 감기·피부질환 등 경증에서는 원격 진료 만족도가 대면과 유사합니다. 다만 청진·촉진이 필요한 경우 한계가 있습니다.',
      },
    })
  }
  console.log('✅ Questions & Answers seeded')

  console.log('\n🎉 Seed completed!')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('관리자    | admin      / admin1234!')
  console.log('교수자1   | prof001    / prof1234!  (김교수 — 1차·2차)')
  console.log('교수자2   | prof002    / prof1234!  (이교수 — 캡스톤)')
  console.log('학생1~10  | 20240001~10 / student1234!')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
}

main().catch(console.error).finally(() => prisma.$disconnect())
