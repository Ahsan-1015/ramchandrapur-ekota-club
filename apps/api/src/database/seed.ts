import mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

// Load .env file manually
const envPath = path.join(__dirname, '../../.env');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [key, ...values] = trimmed.split('=');
      process.env[key.trim()] = values.join('=').trim();
    }
  });
}

const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb://localhost:27017/ramchandrapur_ekota_club';

async function seed() {
  console.log('🌱 Connecting to MongoDB Atlas for full database seeding...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB Atlas.');

  const db = mongoose.connection.db;

  // Clear existing collections
  const collections = ['users', 'members', 'transactions', 'events', 'notices', 'polls'];
  for (const colName of collections) {
    try {
      await db.collection(colName).drop();
      console.log(`🧹 Cleared collection: ${colName}`);
    } catch (e) {
      // Collection may not exist, ignore
    }
  }

  const defaultPasswordHash = await bcrypt.hash('Admin@123456', 10);

  // 1. Create Super Admin User (aaaa.ahshanhabib@gmail.com)
  const superAdminUser = {
    _id: new mongoose.Types.ObjectId(),
    email: 'aaaa.ahshanhabib@gmail.com',
    phone: '01700000000',
    passwordHash: defaultPasswordHash,
    role: 'SUPER_ADMIN',
    status: 'ACTIVE',
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // 2. Create Committee & General Users
  const sampleUsers = [
    {
      _id: new mongoose.Types.ObjectId(),
      email: 'president@ekota.club',
      phone: '01711111111',
      passwordHash: defaultPasswordHash,
      role: 'PRESIDENT',
      status: 'ACTIVE',
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      email: 'secretary@ekota.club',
      phone: '01722222222',
      passwordHash: defaultPasswordHash,
      role: 'SECRETARY',
      status: 'ACTIVE',
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      email: 'treasurer@ekota.club',
      phone: '01733333333',
      passwordHash: defaultPasswordHash,
      role: 'TREASURER',
      status: 'ACTIVE',
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      email: 'donor.opositive@ekota.club',
      phone: '01744444444',
      passwordHash: defaultPasswordHash,
      role: 'MEMBER',
      status: 'ACTIVE',
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      email: 'donor.apositive@ekota.club',
      phone: '01755555555',
      passwordHash: defaultPasswordHash,
      role: 'MEMBER',
      status: 'ACTIVE',
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      email: 'donor.bpositive@ekota.club',
      phone: '01766666666',
      passwordHash: defaultPasswordHash,
      role: 'MEMBER',
      status: 'ACTIVE',
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      email: 'donor.onegative@ekota.club',
      phone: '01777777777',
      passwordHash: defaultPasswordHash,
      role: 'VOLUNTEER',
      status: 'ACTIVE',
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection('users').insertMany([superAdminUser, ...sampleUsers]);
  console.log('👤 Inserted Users (Super Admin + Committee + Members)');

  // 3. Create Member Profiles
  const members = [
    {
      _id: new mongoose.Types.ObjectId(),
      userId: superAdminUser._id,
      membershipId: 'REC-2026-0001',
      fullNameBn: 'আহসান হাবীব',
      fullNameEn: 'Ahsan Habib',
      fatherName: 'মোঃ আব্দুল কুদ্দুস',
      motherName: 'মোছাঃ রেজিয়া বেগম',
      dateOfBirth: new Date('1995-05-15'),
      gender: 'MALE',
      bloodGroup: 'O+',
      isBloodDonor: true,
      lastDonatedDate: new Date('2026-05-10'),
      nidOrBirthCert: '19951234567890',
      occupation: 'Software Engineer & Club Admin',
      education: 'B.Sc in Computer Science',
      presentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      permanentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      emergencyContact: { name: 'হাবিবুর রহমান', relation: 'Brother', phone: '01700000001' },
      skills: ['System Architecture', 'Leadership', 'Web Development'],
      membershipType: 'LIFE',
      joiningDate: new Date('2024-01-01'),
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?data=REC-2026-0001',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      userId: sampleUsers[0]._id,
      membershipId: 'REC-2026-0002',
      fullNameBn: 'মোঃ রফিকুল ইসলাম',
      fullNameEn: 'Md. Rafiqul Islam',
      fatherName: 'মোঃ মকবুল হোসেন',
      motherName: 'জাহানারা বেগম',
      dateOfBirth: new Date('1988-10-12'),
      gender: 'MALE',
      bloodGroup: 'B+',
      isBloodDonor: true,
      nidOrBirthCert: '19889876543210',
      occupation: 'Business',
      presentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      permanentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      emergencyContact: { name: 'সাদেক হোসেন', relation: 'Uncle', phone: '01711111112' },
      skills: ['Management', 'Public Speaking'],
      membershipType: 'GENERAL',
      joiningDate: new Date('2024-01-01'),
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?data=REC-2026-0002',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      userId: sampleUsers[1]._id,
      membershipId: 'REC-2026-0003',
      fullNameBn: 'মাহমুদুল হাসান',
      fullNameEn: 'Mahmudul Hasan',
      fatherName: 'আবুল কাসেম',
      motherName: 'মাজেদা খাতুন',
      dateOfBirth: new Date('1992-03-22'),
      gender: 'MALE',
      bloodGroup: 'A+',
      isBloodDonor: true,
      nidOrBirthCert: '19925555444433',
      occupation: 'Teacher',
      presentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      permanentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      emergencyContact: { name: 'হাসান পারভেজ', relation: 'Brother', phone: '01722222223' },
      skills: ['Event Planning', 'Youth Coordination'],
      membershipType: 'GENERAL',
      joiningDate: new Date('2024-02-15'),
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?data=REC-2026-0003',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      userId: sampleUsers[2]._id,
      membershipId: 'REC-2026-0004',
      fullNameBn: 'তারিকুল ইসলাম',
      fullNameEn: 'Tariqul Islam',
      fatherName: 'নজরুল ইসলাম',
      motherName: 'সুফিয়া বেগম',
      dateOfBirth: new Date('1990-07-08'),
      gender: 'MALE',
      bloodGroup: 'AB+',
      isBloodDonor: true,
      nidOrBirthCert: '19901122334455',
      occupation: 'Banker',
      presentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      permanentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      emergencyContact: { name: 'ফারুক হোসেন', relation: 'Cousin', phone: '01733333334' },
      skills: ['Accounting', 'Financial Planning'],
      membershipType: 'GENERAL',
      joiningDate: new Date('2024-01-10'),
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?data=REC-2026-0004',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      userId: sampleUsers[3]._id,
      membershipId: 'REC-2026-0005',
      fullNameBn: 'মোঃ শফিকুল আলম',
      fullNameEn: 'Md. Shafiqul Alam',
      fatherName: 'আজিজুল হক',
      motherName: 'নুরজাহান বেগম',
      dateOfBirth: new Date('1996-11-05'),
      gender: 'MALE',
      bloodGroup: 'O+',
      isBloodDonor: true,
      nidOrBirthCert: '19967788990011',
      occupation: 'Service',
      presentAddress: 'রামচন্দ্রপুর উত্তর পাড়া, পাবনা',
      permanentAddress: 'রামচন্দ্রপুর উত্তর পাড়া, পাবনা',
      emergencyContact: { name: 'রহিম আলম', relation: 'Father', phone: '01744444445' },
      skills: ['Blood Donation', 'First Aid'],
      membershipType: 'GENERAL',
      joiningDate: new Date('2024-03-01'),
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?data=REC-2026-0005',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      userId: sampleUsers[4]._id,
      membershipId: 'REC-2026-0006',
      fullNameBn: 'আরিফ হোসেন',
      fullNameEn: 'Arif Hossain',
      fatherName: 'মোস্তফা কামাল',
      motherName: 'সালমা খাতুন',
      dateOfBirth: new Date('1998-04-18'),
      gender: 'MALE',
      bloodGroup: 'A+',
      isBloodDonor: true,
      nidOrBirthCert: '19983344556677',
      occupation: 'Student',
      presentAddress: 'রামচন্দ্রপুর পশ্চিম পাড়া',
      permanentAddress: 'রামচন্দ্রপুর পশ্চিম পাড়া',
      emergencyContact: { name: 'মোস্তফা কামাল', relation: 'Father', phone: '01755555556' },
      skills: ['Sports Management', 'Volunteering'],
      membershipType: 'GENERAL',
      joiningDate: new Date('2024-04-10'),
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?data=REC-2026-0006',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      userId: sampleUsers[5]._id,
      membershipId: 'REC-2026-0007',
      fullNameBn: 'জাহিদুল ইসলাম',
      fullNameEn: 'Jahidul Islam',
      fatherName: 'জহুরুল ইসলাম',
      motherName: 'ফরিদা পারভীন',
      dateOfBirth: new Date('1994-09-30'),
      gender: 'MALE',
      bloodGroup: 'O-',
      isBloodDonor: true,
      nidOrBirthCert: '19942233445566',
      occupation: 'Pharmacist',
      presentAddress: 'রামচন্দ্রপুর বাজার রোড',
      permanentAddress: 'রামচন্দ্রপুর বাজার রোড',
      emergencyContact: { name: 'কামরুল হাসান', relation: 'Brother', phone: '01777777778' },
      skills: ['Medical Assistant', 'Emergency Donor'],
      membershipType: 'VOLUNTEER',
      joiningDate: new Date('2024-05-01'),
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?data=REC-2026-0007',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection('members').insertMany(members);
  console.log('🪪 Inserted Member Profiles');

  // 4. Create Initial Financial Income/Expense Transactions
  const transactions = [
    {
      type: 'INCOME',
      category: 'MEMBERSHIP_FEE',
      amount: 15000,
      title: 'বার্ষিক সদস্য চাঁদা সংগৃহীত (২০২৬)',
      description: '৩০ জন সাধারণ সদস্যের ৫০০ টাকা করে মাসিক/বার্ষিক চাঁদা সংগ্রহ',
      transactionDate: new Date('2026-08-01'),
      paymentMethod: 'BKASH',
      referenceNo: 'TRX987654321',
      performedBy: superAdminUser._id,
      isVerified: true,
      createdAt: new Date(),
    },
    {
      type: 'INCOME',
      category: 'DONATION',
      amount: 50000,
      title: 'প্রবাসী একতা ফান্ড অনুদান',
      description: 'যুক্তরাজ্য প্রবাসী একতা সুহৃদদের পক্ষ থেকে শীতবস্ত্র ও রক্তদান ফান্ডের অনুদান',
      transactionDate: new Date('2026-08-03'),
      paymentMethod: 'BANK_TRANSFER',
      referenceNo: 'BANK88776655',
      performedBy: superAdminUser._id,
      isVerified: true,
      createdAt: new Date(),
    },
    {
      type: 'EXPENSE',
      category: 'AID_DISTRIBUTION',
      amount: 18500,
      title: 'বিনামূল্যে ব্লাড গ্রুপিং ও স্বাস্থ্য ক্যাম্প খরচ',
      description: 'রামচন্দ্রপুর প্রাথমিক বিদ্যালয় প্রাঙ্গণে বিনামূল্যে ব্লাড গ্রুপিং কিট ও প্যান্ডেল খরচ',
      transactionDate: new Date('2026-08-05'),
      paymentMethod: 'CASH',
      referenceNo: 'VOUCHER-2026-001',
      performedBy: superAdminUser._id,
      isVerified: true,
      createdAt: new Date(),
    },
  ];

  await db.collection('transactions').insertMany(transactions);
  console.log('💰 Inserted Financial Transactions');

  // 5. Create Initial Club Events
  const events = [
    {
      title: 'বিনামূল্যে রক্তদান শিবির ও ব্লাড গ্রুপিং ক্যাম্প',
      description: 'রামচন্দ্রপুর এলাকার স্থানীয় যুব সমাজ ও সর্বসাধারণের সুবিধার্থে বিনামূল্যে রক্তদান ক্যাম্প পরিচালিত হবে।',
      venue: 'রামচন্দ্রপুর সরকারি প্রাথমিক বিদ্যালয় প্রাঙ্গণ',
      date: '১৫ আগস্ট ২০২৬',
      time: 'সকাল ৯:০০ টা - দুপুর ৩:০০ টা',
      status: 'UPCOMING',
      budget: 15000,
      attendeesCount: 42,
      qrCodeToken: 'EVT-2026-BLOOD-CAMP',
      createdById: superAdminUser._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      title: 'বার্ষিক ব্যাডমিন্টন টুর্নামেন্ট ২০২৬',
      description: 'রামচন্দ্রপুর একতা ক্লাবের বার্ষিক শীতকালীন ব্যাডমিন্টন নক-আউট টুর্নামেন্ট ২০২৬।',
      venue: 'রামচন্দ্রপুর ক্লাব মাঠ',
      date: '২৫ নভেম্বর ২০২৬',
      time: 'সন্ধ্যা ৬:০০ টা',
      status: 'UPCOMING',
      budget: 25000,
      attendeesCount: 28,
      qrCodeToken: 'EVT-2026-BADMINTON',
      createdById: superAdminUser._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection('events').insertMany(events);
  console.log('📅 Inserted Club Events');

  // 6. Create Initial Official Notices
  const notices = [
    {
      title: 'জরুরি মাসিক সাধারণ সভা সংক্রান্ত বিজ্ঞপ্তি',
      content: 'আগামী ১০ আগস্ট ২০২৬ তারিখ শুক্রবার সন্ধ্যা ৭:০০ ঘটিকায় ক্লাব কার্যালয়ে জরুরি মাসিক সভা অনুষ্ঠিত হইবে। সকল সদস্যকে যথাসময়ে উপস্থিত থাকার জন্য বিনীত অনুরোধ করা হলো।',
      category: 'MEETING',
      date: '০৫ আগস্ট ২০২৬',
      isPinned: true,
      publisherRole: 'সাধারণ সম্পাদক (Secretary)',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      title: 'বার্ষিক সদস্য চাঁদা পরিশোধের অনুরোধ',
      content: 'সকল সম্মানীত সদস্যদের অবগত করা যাচ্ছে যে ২০২৬ সালের সদস্য ফি আগামী ১৫ আগস্টের মধ্যে পরিশোধ করার অনুরোধ রইল।',
      category: 'FINANCE',
      date: '০১ আগস্ট ২০২৬',
      isPinned: false,
      publisherRole: 'কোষাধ্যক্ষ (Treasurer)',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection('notices').insertMany(notices);
  console.log('🔔 Inserted Official Notices');

  // 7. Create Initial Voting Polls
  const polls = [
    {
      question: 'রামচন্দ্রপুর বার্ষিক টুর্নামেন্টের প্রধান খেলা কোনটি হওয়া উচিত?',
      description: '২০২৬ সালের বার্ষিক প্রতিযোগিতায় সদস্যদের ভোটের ভিত্তিতে খেলা নির্বাচন করা হবে।',
      options: [
        { optionText: '১. ক্রিকেট টুর্নামেন্ট (Cricket)', votesCount: 15, voters: ['aaaa.ahshanhabib@gmail.com'] },
        { optionText: '২. ফুটবল টুর্নামেন্ট (Football)', votesCount: 8, voters: [] },
        { optionText: '৩. ব্যাডমিন্টন টুর্নামেন্ট (Badminton)', votesCount: 3, voters: [] },
      ],
      status: 'ACTIVE',
      totalVotes: 26,
      createdById: superAdminUser._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection('polls').insertMany(polls);
  console.log('🗳️ Inserted Voting Polls');

  console.log('\n🎉 FULL DATABASE SEEDING COMPLETED SUCCESSFULLY!');
  console.log('----------------------------------------------------');
  console.log('🔑 SUPER ADMIN CREDENTIALS:');
  console.log('   Email:    aaaa.ahshanhabib@gmail.com');
  console.log('   Password: Admin@123456');
  console.log('   Role:     SUPER_ADMIN');
  console.log('----------------------------------------------------');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
