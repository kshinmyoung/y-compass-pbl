import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ──────────────────────────────
  // 1. Create Admin
  // ──────────────────────────────
  const adminPasswordHash = await bcrypt.hash('admin1234!', 12)
  const admin = await prisma.user.upsert({
    where: { studentId: 'admin' },
    update: {},
    create: {
      studentId: 'admin',
      name: '관리자',
      passwordHash: adminPasswordHash,
      role: 'admin',
      isActive: true,
    },
  })
  console.log(`✅ Admin created: ${admin.studentId}`)

  // ──────────────────────────────
  // 2. Create 10 Students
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

  const students = []
  for (const s of studentData) {
    const passwordHash = await bcrypt.hash('student1234!', 10)
    const student = await prisma.user.upsert({
      where: { studentId: s.studentId },
      update: {},
      create: {
        studentId: s.studentId,
        name: s.name,
        passwordHash,
        role: 'student',
        isActive: true,
      },
    })
    students.push(student)
    console.log(`  👤 Student: ${student.name} (${student.studentId})`)
  }

  // ──────────────────────────────
  // 3. Create 2 Sessions (by admin)
  // ──────────────────────────────
  const session1 = await prisma.session.upsert({
    where: { id: 'session-seed-1' },
    update: {},
    create: {
      id: 'session-seed-1',
      title: '2024-1학기 PBL 1차',
      description: '의료 시스템 문제 해결 프로젝트',
      createdBy: admin.id,
    },
  })

  const session2 = await prisma.session.upsert({
    where: { id: 'session-seed-2' },
    update: {},
    create: {
      id: 'session-seed-2',
      title: '2024-1학기 PBL 2차',
      description: '환경 지속가능성 탐구 프로젝트',
      createdBy: admin.id,
    },
  })
  console.log(`✅ Sessions created: ${session1.title}, ${session2.title}`)

  // ──────────────────────────────
  // 4. Sample PBL Charts
  // ──────────────────────────────
  const pblSamples = [
    {
      student: students[0],
      hypotheses: '현재 병원 예약 시스템의 비효율성이 환자 만족도 저하의 주요 원인일 것이다.',
      facts: '병원 평균 대기 시간은 45분이며, 70%의 환자가 예약 시스템에 불만족한다.',
      learningIssues: '효율적인 예약 알고리즘, 사용자 경험 설계 원칙, 의료 정보 보안 규정',
      actionPlan: '1) 현재 예약 프로세스 분석 2) 유사 시스템 벤치마킹 3) 프로토타입 설계',
    },
    {
      student: students[1],
      hypotheses: '디지털 건강 기록 시스템 도입이 의료진의 업무 효율을 30% 향상시킬 것이다.',
      facts: '종이 기반 기록은 평균 15분의 추가 행정 시간을 요구한다.',
      learningIssues: 'EHR 시스템 표준, HIPAA 규정, 데이터베이스 설계',
      actionPlan: '1) 기존 EHR 시스템 분석 2) 의료진 인터뷰 3) 요구사항 도출',
    },
    {
      student: students[2],
      hypotheses: '지역사회 기반 예방 의료 프로그램이 만성 질환 발생률을 20% 줄일 수 있다.',
      facts: '만성 질환의 80%는 예방 가능하며, 조기 발견이 치료 비용을 60% 절감한다.',
      learningIssues: '예방 의학 원칙, 공중 보건 정책, 커뮤니티 헬스케어 모델',
      actionPlan: '1) 지역 보건소 방문 2) 예방 프로그램 사례 연구 3) 모델 제안서 작성',
    },
  ]

  for (const pbl of pblSamples) {
    await prisma.pblChart.upsert({
      where: { sessionId_userId: { sessionId: session1.id, userId: pbl.student.id } },
      update: {},
      create: {
        sessionId: session1.id,
        userId: pbl.student.id,
        hypotheses: pbl.hypotheses,
        facts: pbl.facts,
        learningIssues: pbl.learningIssues,
        actionPlan: pbl.actionPlan,
      },
    })
  }
  console.log(`✅ PBL charts created: ${pblSamples.length}개`)

  // ──────────────────────────────
  // 5. Sample KWL Reflections
  // ──────────────────────────────
  const kwlSamples = [
    {
      student: students[0],
      know: '병원 예약 시스템의 기본 구조와 환자 흐름에 대해 알고 있다.',
      wantToKnow: '최신 의료 정보 기술 트렌드와 AI 활용 사례가 궁금하다.',
      learned: '사용자 중심 설계의 중요성과 의료 시스템에서의 UX 원칙을 배웠다.',
    },
    {
      student: students[3],
      know: '데이터베이스의 기본 개념과 SQL 쿼리를 알고 있다.',
      wantToKnow: '의료 데이터 표준(HL7, FHIR)에 대해 더 알고 싶다.',
      learned: '의료 정보학의 복잡성과 다학제적 접근의 필요성을 깨달았다.',
    },
    {
      student: students[4],
      know: '공중 보건의 기본 개념과 역학 조사 방법을 알고 있다.',
      wantToKnow: '디지털 역학과 데이터 기반 예방 전략이 궁금하다.',
      learned: '예방 의학이 치료 의학보다 비용 효율적임을 데이터로 확인했다.',
    },
  ]

  for (const kwl of kwlSamples) {
    await prisma.reflectionKWL.upsert({
      where: { sessionId_userId: { sessionId: session1.id, userId: kwl.student.id } },
      update: {},
      create: {
        sessionId: session1.id,
        userId: kwl.student.id,
        know: kwl.know,
        wantToKnow: kwl.wantToKnow,
        learned: kwl.learned,
      },
    })
  }
  console.log(`✅ KWL reflections created: ${kwlSamples.length}개`)

  // ──────────────────────────────
  // 6. Sample Questions
  // ──────────────────────────────
  const questionSamples = [
    {
      student: students[0],
      title: '의료 예약 시스템에서 동시성 처리는 어떻게 하나요?',
      body: '여러 환자가 동시에 같은 시간대를 예약하려 할 때 발생하는 충돌을 어떻게 처리해야 할까요? 트랜잭션 관리 방법이 궁금합니다.',
      visibility: 'public',
      withAnswer: true,
      answerBody: '이중 예약 충돌은 데이터베이스 레벨의 비관적 잠금(Pessimistic Locking) 또는 낙관적 잠금(Optimistic Locking)으로 해결할 수 있습니다. 의료 시스템에서는 데이터 일관성이 중요하므로 SELECT FOR UPDATE를 활용한 비관적 잠금을 권장합니다.',
    },
    {
      student: students[1],
      title: 'FHIR 표준에서 Patient 리소스 구조가 어떻게 되나요?',
      body: 'HL7 FHIR의 Patient 리소스를 구현해야 하는데, 필수 필드와 선택 필드의 구분이 헷갈립니다. 참고할 수 있는 예시 코드가 있을까요?',
      visibility: 'public',
      withAnswer: false,
    },
    {
      student: students[2],
      title: '개인 질문: 프로젝트 제출 기한 연장 가능한가요?',
      body: '개인 사정으로 이번 주 제출이 어렵습니다. 1주일 연장이 가능한지 문의드립니다.',
      visibility: 'private',
      withAnswer: true,
      answerBody: '네, 다음 주 금요일까지 연장을 허용합니다. 제출 전 반드시 이메일로 사전 통보해주세요.',
    },
    {
      student: students[5],
      title: '예방 의학 프로그램의 효과 측정 지표는 무엇인가요?',
      body: '커뮤니티 기반 예방 프로그램의 성공 여부를 어떤 지표로 측정할 수 있나요? QALY나 DALYs 외에 다른 지표가 있는지 궁금합니다.',
      visibility: 'public',
      withAnswer: false,
    },
  ]

  for (const q of questionSamples) {
    const question = await prisma.question.create({
      data: {
        sessionId: session1.id,
        userId: q.student.id,
        title: q.title,
        body: q.body,
        visibility: q.visibility,
      },
    })

    if (q.withAnswer && q.answerBody) {
      await prisma.answer.create({
        data: {
          questionId: question.id,
          userId: admin.id,
          body: q.answerBody,
        },
      })
    }
  }
  console.log(`✅ Questions created: ${questionSamples.length}개`)

  // ──────────────────────────────
  // 7. Sample data for Session 2
  // ──────────────────────────────
  await prisma.pblChart.upsert({
    where: { sessionId_userId: { sessionId: session2.id, userId: students[6].id } },
    update: {},
    create: {
      sessionId: session2.id,
      userId: students[6].id,
      hypotheses: '재생 에너지 전환이 탄소 배출을 50% 이상 감소시킬 것이다.',
      facts: '현재 화석 연료가 전체 에너지의 75%를 차지하고 있다.',
      learningIssues: '태양광 에너지 기술, 에너지 저장 시스템, 탄소 중립 정책',
      actionPlan: '1) 지역 에너지 사용 현황 분석 2) 재생 에너지 기술 조사 3) 전환 로드맵 작성',
    },
  })

  await prisma.reflectionKWL.upsert({
    where: { sessionId_userId: { sessionId: session2.id, userId: students[7].id } },
    update: {},
    create: {
      sessionId: session2.id,
      userId: students[7].id,
      know: '기후 변화의 기본 메커니즘과 온실 가스 효과를 이해하고 있다.',
      wantToKnow: '탄소 포집 기술의 현재 수준과 경제적 타당성이 궁금하다.',
      learned: '지속 가능한 개발이 경제 성장과 양립 가능함을 사례를 통해 학습했다.',
    },
  })

  console.log('\n🎉 Seeding completed!')
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📝 Login Credentials:')
  console.log('  Admin   : studentId=admin      / password=admin1234!')
  console.log('  Student : studentId=20240001   / password=student1234!')
  console.log('  (All 10 students use: student1234!)')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
