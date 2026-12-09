import type {
  AccommodationStatus,
  Gender,
  LanguageCode,
  ScholarshipStatus,
  UserRole,
} from "../types/student";

export interface TranslationMessages {
  langName: string;
  shortCode: string;
  nav: {
    studentManagement: string;
    studentPortal: string;
    adminPage: string;
    home: string;
    about: string;
    dormitory3d: string;
    floors: string;
    rooms: string;
    roomGallery: string;
    facilities: string;
    announcements: string;
    contact: string;
    allSections: string;
  };
  dashboard: {
    badge: string;
    title: string;
    subtitle: string;
    apiStatusLocal: string;
    demoDataBadge: string;
    addStudentBtn: string;
    resetDemoBtn: string;
    clearDemoConfirmTitle: string;
    resetDemoConfirmText: string;
    confirmReset: string;
    cancel: string;
    viewSectionTitle: string;
    roleLabel: string;
    privacyMaskOn: string;
    privacyMaskOff: string;
    piiMaskedHint: string;
    adminOnlyHint: string;
    loadingText: string;
    stats: {
      totalStudents: string;
      stayingStudents: string;
      checkedOutStudents: string;
      availableRooms: string;
      roomsBreakdown: string;
      bedsSummary: string;
      pendingBadge: string;
    };
    roles: Record<UserRole, { label: string; desc: string }>;
  };
  filters: {
    searchPlaceholder: string;
    floorAll: string;
    floorPrefix: string;
    roomAll: string;
    genderAll: string;
    statusAll: string;
    clearFilters: string;
    resultsCount: string;
  };
  table: {
    studentId: string;
    studentName: string;
    academic: string;
    dormAssignment: string;
    contact: string;
    dates: string;
    status: string;
    actions: string;
    bedLabel: string;
    floorLabel: string;
    roomLabel: string;
    viewBtn: string;
    editBtn: string;
    transferBtn: string;
    deleteBtn: string;
    emptyTitle: string;
    emptySubtitle: string;
    addFirstBtn: string;
    pageOf: string;
    rowsPerPage: string;
    prev: string;
    next: string;
  };
  form: {
    addTitle: string;
    editTitle: string;
    addSubtitle: string;
    editSubtitle: string;
    personalSection: string;
    academicSection: string;
    dormitorySection: string;
    studentId: string;
    studentIdPlaceholder: string;
    fullName: string;
    fullNamePlaceholder: string;
    gender: string;
    dateOfBirth: string;
    nationality: string;
    nationalityPlaceholder: string;
    phoneNumber: string;
    phonePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    profilePhoto: string;
    uploadPhoto: string;
    removePhoto: string;
    photoHint: string;
    university: string;
    universityPlaceholder: string;
    faculty: string;
    facultyPlaceholder: string;
    major: string;
    majorPlaceholder: string;
    academicYear: string;
    yearPrefix: string;
    graduateYear: string;
    scholarshipStatus: string;
    building: string;
    floor: string;
    roomNumber: string;
    selectRoomPlaceholder: string;
    bedNumber: string;
    bedOccupiedTag: string;
    bedFreeTag: string;
    bedCurrentTag: string;
    roomCapacityInfo: string;
    roomFullWarning: string;
    checkInDate: string;
    expectedCheckOutDate: string;
    accommodationStatus: string;
    saveAdd: string;
    saveEdit: string;
    saving: string;
    cancel: string;
  };
  profile: {
    title: string;
    personalInfo: string;
    academicInfo: string;
    dormitoryInfo: string;
    viewIn3DBtn: string;
    editBtn: string;
    transferBtn: string;
    deleteBtn: string;
    closeBtn: string;
    protectedField: string;
    createdAt: string;
    updatedAt: string;
  };
  deleteDialog: {
    title: string;
    warning: string;
    studentSummaryLabel: string;
    roomReleaseNote: string;
    confirmBtn: string;
    deletingBtn: string;
    cancelBtn: string;
  };
  transferModal: {
    title: string;
    subtitle: string;
    currentAssignment: string;
    targetAssignment: string;
    reasonLabel: string;
    reasonPlaceholder: string;
    confirmTransfer: string;
    transferring: string;
    cancel: string;
  };
  roomIntegration: {
    occupiedBy: string;
    noOccupants: string;
    freeBedsLabel: string;
    assignHereBtn: string;
    transferOccupantBtn: string;
    viewStudentBtn: string;
    inspectRoomBtn: string;
    roomModalTitle: string;
    commonRoomNotice: string;
    floorExplorerStudentsLabel: string;
    bedSlotLabel: string;
    emptyBedSlot: string;
    roomStatusFree: string;
    roomStatusPartial: string;
    roomStatusFull: string;
    roomStatusShared: string;
  };
  enums: {
    gender: Record<Gender, string>;
    scholarship: Record<ScholarshipStatus, string>;
    status: Record<AccommodationStatus, string>;
  };
  validation: {
    required: string;
    invalidEmail: string;
    invalidPhone: string;
    invalidDob: string;
    dobAgeRange: string;
    invalidDate: string;
    checkoutAfterCheckin: string;
    duplicateStudentId: string;
    invalidRoomForFloor: string;
    commonRoomNotAllowed: string;
    bedExceedsCapacity: string;
    bedAlreadyOccupied: string;
    roomCapacityOverflow: string;
    photoTooLarge: string;
    photoInvalidType: string;
    unauthorized: string;
  };
  notifications: {
    createSuccessTitle: string;
    createSuccessMsg: string;
    updateSuccessTitle: string;
    updateSuccessMsg: string;
    deleteSuccessTitle: string;
    deleteSuccessMsg: string;
    transferSuccessTitle: string;
    transferSuccessMsg: string;
    resetSuccessTitle: string;
    resetSuccessMsg: string;
    selfRegSuccessTitle: string;
    selfRegSuccessMsg: string;
    approveSuccessTitle: string;
    approveSuccessMsg: string;
    rejectSuccessTitle: string;
    rejectSuccessMsg: string;
    errorTitle: string;
  };
  studentPortal: {
    badge: string;
    title: string;
    subtitle: string;
    privacyBanner: string;
    openFormBtn: string;
    closeFormBtn: string;
    submitSelfRegBtn: string;
    pendingApprovalTag: string;
    pendingApprovalNote: string;
    receiptTitle: string;
    receiptSubtitle: string;
    registerAnotherBtn: string;
    adminShortcutLabel: string;
    openAdminPageBtn: string;
    floorSummaryTitle: string;
    freeBedsMetric: string;
    freeRoomsMetric: string;
    registerBedBtn: string;
  };
  adminPage: {
    portalTitle: string;
    portalSubtitle: string;
    backToUserSite: string;
    signOutBtn: string;
    loginTitle: string;
    loginSubtitle: string;
    usernameLabel: string;
    passcodeLabel: string;
    signInBtn: string;
    invalidCredentials: string;
    demoAuthNote: string;
    quickFillAdmin: string;
    quickFillStaff: string;
    tabs: {
      overview: string;
      students: string;
      rooms: string;
      system: string;
    };
    pendingQueueTitle: string;
    pendingQueueEmpty: string;
    approveBtn: string;
    rejectBtn: string;
    roomMatrixTitle: string;
    roomMatrixSubtitle: string;
    exportCsvBtn: string;
    exportCsvDesc: string;
    backendNoteTitle: string;
    backendNoteBody: string;
    backendNoteBodyNeon: string;
    backendModeNeon: string;
    backendModeLocal: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationMessages> = {
  km: {
    langName: "ខ្មែរ",
    shortCode: "KH",
    nav: {
      studentManagement: "គ្រប់គ្រងទិន្នន័យនិស្សិត",
      studentPortal: "ចុះឈ្មោះនិស្សិត",
      adminPage: "ទំព័រ Admin",
      home: "Home",
      about: "About Me",
      dormitory3d: "3D Dormitory",
      floors: "Floors 1, 2 & 3",
      rooms: "Room Info",
      roomGallery: "Room Gallery",
      facilities: "Facilities",
      announcements: "Announcements",
      contact: "Contact",
      allSections: "All Sections",
    },
    dashboard: {
      badge: "ប្រព័ន្ធគ្រប់គ្រងអន្តេវាសិកដ្ឋាន • ដុងដុក",
      title: "គ្រប់គ្រងទិន្នន័យនិស្សិត",
      subtitle:
        "គ្រប់គ្រងព័ត៌មាននិស្សិត កំណត់បន្ទប់ និងគ្រែស្នាក់នៅជាន់ទី ១–៣ ដោយភ្ជាប់ផ្ទាល់ជាមួយអគារ 3D",
      apiStatusLocal:
        "រក្សាទុកក្នុងកម្មវិធី (Local Persistence) • ត្រៀមរួចរាល់សម្រាប់ ASP.NET Core C# & PostgreSQL",
      demoDataBadge: "DEMO DATA",
      addStudentBtn: "បញ្ចូលទិន្នន័យនិស្សិត",
      resetDemoBtn: "ស្ដារទិន្នន័យសាកល្បង",
      clearDemoConfirmTitle: "ស្ដារទិន្នន័យសាកល្បងឡើងវិញ?",
      resetDemoConfirmText:
        "សកម្មភាពនេះនឹងកំណត់បញ្ជីនិស្សិតទៅជាទិន្នន័យសាកល្បង (DEMO DATA) ដើមវិញ។",
      confirmReset: "បាទ/ចាស ស្ដារឡើងវិញ",
      cancel: "បោះបង់",
      viewSectionTitle: "បង្ហាញទិន្នន័យនិស្សិត",
      roleLabel: "សិទ្ធិប្រើប្រាស់ (RBAC)",
      privacyMaskOn: "លាក់ព័ត៌មានឯកជន",
      privacyMaskOff: "បង្ហាញព័ត៌មានពេញ",
      piiMaskedHint: "ព័ត៌មានផ្ទាល់ខ្លួនត្រូវបានការពារ (PII Protected)",
      adminOnlyHint: "ត្រូវការសិទ្ធិអ្នកគ្រប់គ្រង",
      loadingText: "កំពុងដំណើរការទិន្នន័យនិស្សិត...",
      stats: {
        totalStudents: "ចំនួននិស្សិតសរុប",
        stayingStudents: "ចំនួននិស្សិតកំពុងស្នាក់នៅ",
        checkedOutStudents: "ចំនួននិស្សិតដែលបានចាកចេញ",
        availableRooms: "ចំនួនបន្ទប់ដែលនៅទំនេរ",
        roomsBreakdown: "ទំនេរទាំងស្រុង {empty} • មានគ្រែទំនេរ {partial}",
        bedsSummary: "គ្រែប្រើប្រាស់ {occupied}/{total} • រង់ចាំ {pending}",
        pendingBadge: "រង់ចាំ {count}",
      },
      roles: {
        admin: {
          label: "អ្នកគ្រប់គ្រង (Admin)",
          desc: "សិទ្ធិពេញលេញ៖ បញ្ចូល កែប្រែ ផ្ទេរបន្ទប់ និងលុប",
        },
        staff: {
          label: "បុគ្គលិក (Staff)",
          desc: "អាចបញ្ចូល កែប្រែ និងផ្ទេរបន្ទប់ (មិនអាចលុប)",
        },
        viewer: {
          label: "អ្នកមើល (Viewer)",
          desc: "មើលបានតែប៉ុណ្ណោះ • លាក់លេខទូរស័ព្ទ អ៊ីមែល និងថ្ងៃកំណើត",
        },
      },
    },
    filters: {
      searchPlaceholder: "ស្វែងរកតាមឈ្មោះ លេខសម្គាល់ បន្ទប់ ឬលេខទូរស័ព្ទ...",
      floorAll: "គ្រប់ជាន់ (១–៣)",
      floorPrefix: "ជាន់ទី",
      roomAll: "គ្រប់បន្ទប់",
      genderAll: "គ្រប់ភេទ",
      statusAll: "គ្រប់ស្ថានភាព",
      clearFilters: "សម្អាតតម្រង",
      resultsCount: "បង្ហាញ {shown} ក្នុងចំណោម {total} នាក់",
    },
    table: {
      studentId: "លេខសម្គាល់និស្សិត",
      studentName: "ឈ្មោះពេញ",
      academic: "ការសិក្សា",
      dormAssignment: "បន្ទប់ និងគ្រែ",
      contact: "ទំនាក់ទំនង",
      dates: "កាលបរិច្ឆេទស្នាក់នៅ",
      status: "ស្ថានភាព",
      actions: "សកម្មភាព",
      bedLabel: "គ្រែ",
      floorLabel: "ជាន់",
      roomLabel: "បន្ទប់",
      viewBtn: "មើល",
      editBtn: "កែប្រែ",
      transferBtn: "ផ្ទេរ",
      deleteBtn: "លុប",
      emptyTitle: "មិនមានទិន្នន័យនិស្សិតត្រូវនឹងការស្វែងរកទេ",
      emptySubtitle:
        "សូមសាកល្បងប្តូរពាក្យស្វែងរក តម្រង ឬបន្ថែមទិន្នន័យនិស្សិតថ្មី។",
      addFirstBtn: "បញ្ចូលទិន្នន័យនិស្សិតថ្មី",
      pageOf: "ទំព័រ {page} នៃ {totalPages}",
      rowsPerPage: "ជួរក្នុង ១ ទំព័រ",
      prev: "មុន",
      next: "បន្ទាប់",
    },
    form: {
      addTitle: "បញ្ចូលទិន្នន័យនិស្សិត",
      editTitle: "កែប្រែទិន្នន័យនិស្សិត",
      addSubtitle: "បំពេញព័ត៌មានផ្ទាល់ខ្លួន ការសិក្សា និងបន្ទប់ស្នាក់នៅ",
      editSubtitle: "ធ្វើបច្ចុប្បន្នភាពព័ត៌មាននិស្សិត និងការកំណត់បន្ទប់/គ្រែ",
      personalSection: "១. ព័ត៌មានផ្ទាល់ខ្លួន",
      academicSection: "២. ព័ត៌មានការសិក្សា",
      dormitorySection: "៣. ព័ត៌មានអន្តេវាសិកដ្ឋាន",
      studentId: "លេខសម្គាល់និស្សិត",
      studentIdPlaceholder: "ឧ. NUOL-2026-011",
      fullName: "ឈ្មោះពេញ",
      fullNamePlaceholder: "ឧ. សុខ ចាន់ណា",
      gender: "ភេទ",
      dateOfBirth: "ថ្ងៃខែឆ្នាំកំណើត",
      nationality: "សញ្ជាតិ",
      nationalityPlaceholder: "ឧ. ខ្មែរ / ឡាវ",
      phoneNumber: "លេខទូរស័ព្ទ",
      phonePlaceholder: "+856 20 5550 1234",
      email: "អ៊ីមែល",
      emailPlaceholder: "student@nuol.edu.la",
      profilePhoto: "រូបថតនិស្សិត",
      uploadPhoto: "ជ្រើសរើសរូបថត",
      removePhoto: "ដករូបចេញ",
      photoHint: "PNG/JPG រហូតដល់ 2MB",
      university: "សាកលវិទ្យាល័យ",
      universityPlaceholder: "National University of Laos (NUOL)",
      faculty: "មហាវិទ្យាល័យ",
      facultyPlaceholder: "ឧ. មហាវិទ្យាល័យវិស្វកម្ម",
      major: "ជំនាញសិក្សា",
      majorPlaceholder: "ឧ. វិស្វកម្មកុំព្យូទ័រ",
      academicYear: "ឆ្នាំសិក្សា",
      yearPrefix: "ឆ្នាំទី",
      graduateYear: "ក្រោយឧត្តមសិក្សា",
      scholarshipStatus: "ស្ថានភាពអាហារូបករណ៍",
      building: "អគារ",
      floor: "ជាន់",
      roomNumber: "លេខបន្ទប់",
      selectRoomPlaceholder: "ជ្រើសរើសបន្ទប់",
      bedNumber: "លេខគ្រែ",
      bedOccupiedTag: "មានអ្នកស្នាក់នៅ",
      bedFreeTag: "ទំនេរ",
      bedCurrentTag: "គ្រែបច្ចុប្បន្ន",
      roomCapacityInfo: "ចំណុះបន្ទប់៖ {occupied}/{capacity} គ្រែ",
      roomFullWarning: "បន្ទប់នេះពេញហើយ! សូមជ្រើសរើសបន្ទប់ផ្សេង ឬប្តូរស្ថានភាព។",
      checkInDate: "ថ្ងៃចូលស្នាក់នៅ",
      expectedCheckOutDate: "ថ្ងៃរំពឹងចាកចេញ",
      accommodationStatus: "ស្ថានភាពស្នាក់នៅ",
      saveAdd: "រក្សាទុកទិន្នន័យនិស្សិត",
      saveEdit: "រក្សាទុកការកែប្រែ",
      saving: "កំពុងរក្សាទុក...",
      cancel: "បោះបង់",
    },
    profile: {
      title: "ប្រវត្តិរូបនិស្សិតលម្អិត",
      personalInfo: "ព័ត៌មានផ្ទាល់ខ្លួន",
      academicInfo: "ព័ត៌មានការសិក្សា",
      dormitoryInfo: "ការចាត់ចែងអន្តេវាសិកដ្ឋាន",
      viewIn3DBtn: "មើលបន្ទប់ក្នុង 3D",
      editBtn: "កែប្រែទិន្នន័យ",
      transferBtn: "ផ្ទេរបន្ទប់",
      deleteBtn: "លុបទិន្នន័យ",
      closeBtn: "បិទ",
      protectedField: "បានការពារ (PII)",
      createdAt: "បង្កើតនៅ",
      updatedAt: "កែប្រែចុងក្រោយ",
    },
    deleteDialog: {
      title: "បញ្ជាក់ការលុបទិន្នន័យនិស្សិត",
      warning:
        "តើអ្នកពិតជាចង់លុបទិន្នន័យនិស្សិតនេះមែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។",
      studentSummaryLabel: "និស្សិតដែលត្រូវលុប",
      roomReleaseNote:
        "គ្រែស្នាក់នៅក្នុងបន្ទប់ {room} (គ្រែ {bed}) នឹងត្រូវដោះលែងឱ្យទំនេរវិញភ្លាមៗ។",
      confirmBtn: "បញ្ជាក់ការលុប",
      deletingBtn: "កំពុងលុប...",
      cancelBtn: "បោះបង់",
    },
    transferModal: {
      title: "ផ្ទេរបន្ទប់ និងគ្រែស្នាក់នៅ",
      subtitle: "ផ្លាស់ប្តូរជាន់ បន្ទប់ ឬគ្រែរបស់និស្សិតដោយរក្សាចំណុះបន្ទប់ត្រឹមត្រូវ",
      currentAssignment: "ទីតាំងស្នាក់នៅបច្ចុប្បន្ន",
      targetAssignment: "ទីតាំងស្នាក់នៅថ្មី",
      reasonLabel: "មូលហេតុនៃការផ្ទេរ (ស្រេចចិត្ត)",
      reasonPlaceholder: "ឧ. ផ្លាស់ទៅជាន់ទី ៣ សម្រាប់បន្ទប់សិក្សាស្ងប់ស្ងាត់",
      confirmTransfer: "បញ្ជាក់ការផ្ទេរ",
      transferring: "កំពុងផ្ទេរ...",
      cancel: "បោះបង់",
    },
    roomIntegration: {
      occupiedBy: "និស្សិតកំពុងស្នាក់នៅក្នុងបន្ទប់នេះ",
      noOccupants: "បន្ទប់នេះទំនេរទាំងស្រុង និងត្រៀមសម្រាប់ការចាត់ចែងថ្មី។",
      freeBedsLabel: "គ្រែទំនេរ {free}/{capacity}",
      assignHereBtn: "ចាត់ចែងនិស្សិតចូលបន្ទប់នេះ",
      transferOccupantBtn: "ផ្ទេរ",
      viewStudentBtn: "ប្រវត្តិរូប",
      inspectRoomBtn: "ព័ត៌មាននិស្សិតក្នុងបន្ទប់",
      roomModalTitle: "ស្ថានភាពបន្ទប់ {room} • ជាន់ទី {floor}",
      commonRoomNotice: "នេះជាបន្ទប់រួម/ការិយាល័យ មិនមែនសម្រាប់ស្នាក់នៅទេ។",
      floorExplorerStudentsLabel: "និស្សិតស្នាក់នៅ ({count})",
      bedSlotLabel: "គ្រែទី {bed}",
      emptyBedSlot: "គ្រែទំនេរ — អាចបញ្ចូលនិស្សិតបាន",
      roomStatusFree: "ទំនេរ",
      roomStatusPartial: "នៅមានគ្រែ",
      roomStatusFull: "ពេញ",
      roomStatusShared: "រួម",
    },
    enums: {
      gender: {
        male: "ប្រុស",
        female: "ស្រី",
        other: "ផ្សេងៗ",
      },
      scholarship: {
        full: "អាហារូបករណ៍ពេញលេញ",
        partial: "អាហារូបករណ៍ដោយផ្នែក",
        self_funded: "បង់ថ្លៃដោយខ្លួនឯង",
      },
      status: {
        staying: "កំពុងស្នាក់នៅ",
        checked_out: "បានចាកចេញ",
        pending: "រង់ចាំចូលស្នាក់នៅ",
      },
    },
    validation: {
      required: "សូមបំពេញព័ត៌មាននេះ",
      invalidEmail: "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ",
      invalidPhone: "លេខទូរស័ព្ទត្រូវមាន ៨–១៥ ខ្ទង់ (ឧ. +856 20 5550 1234)",
      invalidDob: "ថ្ងៃខែឆ្នាំកំណើតមិនត្រឹមត្រូវទេ",
      dobAgeRange: "អាយុនិស្សិតត្រូវនៅចន្លោះពី ១៥ ដល់ ៦៥ ឆ្នាំ",
      invalidDate: "កាលបរិច្ឆេទមិនត្រឹមត្រូវទេ",
      checkoutAfterCheckin: "ថ្ងៃរំពឹងចាកចេញត្រូវតែក្រោយថ្ងៃចូលស្នាក់នៅ",
      duplicateStudentId: "លេខសម្គាល់និស្សិតនេះមានរួចហើយ",
      invalidRoomForFloor: "លេខបន្ទប់មិនត្រូវនឹងជាន់ដែលបានជ្រើសរើសទេ",
      commonRoomNotAllowed: "បន្ទប់រួម/ការិយាល័យមិនអាចចាត់ចែងនិស្សិតបានទេ",
      bedExceedsCapacity: "លេខគ្រែលើសពីចំណុះអតិបរមានៃបន្ទប់នេះ",
      bedAlreadyOccupied: "គ្រែនេះមាននិស្សិតផ្សេងកំពុងស្នាក់នៅរួចហើយ",
      roomCapacityOverflow: "បន្ទប់នេះពេញចំណុះហើយ មិនអាចបន្ថែមនិស្សិតបានទៀតទេ",
      photoTooLarge: "រូបថតត្រូវមានទំហំតូចជាង 2MB",
      photoInvalidType: "សូមជ្រើសរើសឯកសាររូបភាព (JPG, PNG, WEBP)",
      unauthorized: "អ្នកមិនមានសិទ្ធិអនុវត្តសកម្មភាពនេះទេ (RBAC)",
    },
    notifications: {
      createSuccessTitle: "បញ្ចូលបានជោគជ័យ",
      createSuccessMsg: "បានបញ្ចូលនិស្សិត {name} ទៅបន្ទប់ {room} គ្រែ {bed} រួចរាល់។",
      updateSuccessTitle: "កែប្រែបានជោគជ័យ",
      updateSuccessMsg: "បានធ្វើបច្ចុប្បន្នភាពទិន្នន័យរបស់ {name} រួចរាល់។",
      deleteSuccessTitle: "លុបបានជោគជ័យ",
      deleteSuccessMsg: "បានលុបទិន្នន័យរបស់ {name} និងដោះលែងបន្ទប់ {room} រួចរាល់។",
      transferSuccessTitle: "ផ្ទេរបន្ទប់បានជោគជ័យ",
      transferSuccessMsg: "បានផ្ទេរ {name} ទៅបន្ទប់ {room} (គ្រែ {bed}) រួចរាល់។",
      resetSuccessTitle: "ស្ដារទិន្នន័យជោគជ័យ",
      resetSuccessMsg: "បានស្ដារទិន្នន័យសាកល្បង (DEMO DATA) ដើមឡើងវិញ។",
      selfRegSuccessTitle: "បានផ្ញើព័ត៌មានចុះឈ្មោះជោគជ័យ",
      selfRegSuccessMsg: "ព័ត៌មានរបស់ {name} ត្រូវបានកត់ត្រាសម្រាប់បន្ទប់ {room} (គ្រែ {bed}) កំពុងរង់ចាំ Admin អនុម័ត។",
      approveSuccessTitle: "អនុម័តបានជោគជ័យ",
      approveSuccessMsg: "បានអនុម័តឱ្យ {name} ចូលស្នាក់នៅក្នុងបន្ទប់ {room} រួចរាល់។",
      rejectSuccessTitle: "បានបដិសេធសំណើ",
      rejectSuccessMsg: "បានលុបសំណើរបស់ {name} និងដោះលែងគ្រែវិញរួចរាល់។",
      errorTitle: "មានបញ្ហាកើតឡើង",
    },
    studentPortal: {
      badge: "ច្រកចុះឈ្មោះសម្រាប់និស្សិត (User Portal)",
      title: "បំពេញព័ត៌មាននិស្សិតដោយខ្លួនឯង",
      subtitle:
        "និស្សិតអាចបំពេញព័ត៌មានផ្ទាល់ខ្លួន ការសិក្សា និងជ្រើសរើសជាន់ បន្ទប់ និងគ្រែទំនេរដោយខ្លួនឯង។ សំណើនឹងត្រូវផ្ញើទៅកាន់ Admin ដើម្បីត្រួតពិនិត្យ និងអនុម័ត។",
      privacyBanner:
        "សុវត្ថិភាពព័ត៌មាន៖ ទំព័រសម្រាប់ User មិនបង្ហាញទិន្នន័យឯកជនរបស់និស្សិតដទៃទេ។ ការគ្រប់គ្រងទិន្នន័យពេញលេញស្ថិតនៅលើទំព័រ Admin ដាច់ដោយឡែក។",
      openFormBtn: "បំពេញព័ត៌មានចុះឈ្មោះ",
      closeFormBtn: "បង្រួមទម្រង់",
      submitSelfRegBtn: "បញ្ជូនព័ត៌មានចុះឈ្មោះ",
      pendingApprovalTag: "រង់ចាំការអនុម័តពី Admin",
      pendingApprovalNote:
        "ស្ថានភាពត្រូវបានកំណត់ជា «រង់ចាំចូលស្នាក់នៅ» ដោយស្វ័យប្រវត្តិ រហូតដល់ Admin ត្រួតពិនិត្យរួចរាល់។",
      receiptTitle: "បានបញ្ជូនព័ត៌មាននិស្សិតដោយជោគជ័យ!",
      receiptSubtitle:
        "គ្រែរបស់អ្នកត្រូវបានកក់ទុកបណ្ដោះអាសន្ន។ សូមរក្សាលេខសម្គាល់និស្សិតខាងក្រោមសម្រាប់ពិនិត្យជាមួយ Admin។",
      registerAnotherBtn: "បំពេញព័ត៌មាននិស្សិតម្នាក់ទៀត",
      adminShortcutLabel: "សម្រាប់អ្នកគ្រប់គ្រងអន្តេវាសិកដ្ឋាន",
      openAdminPageBtn: "ចូលទៅទំព័រ Admin ដាច់ដោយឡែក",
      floorSummaryTitle: "ភាពទំនេរនៃបន្ទប់ 3-Bed Suite បច្ចុប្បន្ន",
      freeBedsMetric: "គ្រែនៅទំនេរសរុប",
      freeRoomsMetric: "បន្ទប់នៅមានគ្រែទំនេរ",
      registerBedBtn: "ចុះឈ្មោះចូលបន្ទប់នេះ",
    },
    adminPage: {
      portalTitle: "មជ្ឈមណ្ឌលគ្រប់គ្រង Admin (Admin Portal)",
      portalSubtitle: "ទំព័រដាច់ដោយឡែកពី Users សម្រាប់គ្រប់គ្រងទិន្នន័យនិស្សិត និងអនុម័តបន្ទប់ស្នាក់នៅ",
      backToUserSite: "ត្រឡប់ទៅគេហទំព័រ Users",
      signOutBtn: "ចាកចេញ",
      loginTitle: "ចូលប្រើប្រាស់ទំព័រ Admin",
      loginSubtitle:
        "ទំព័រនេះត្រូវបានបំបែកដាច់ពីទំព័រ Users ទូទៅ ដើម្បីការពារព័ត៌មានផ្ទាល់ខ្លួនរបស់និស្សិត និងអនុញ្ញាតឱ្យគ្រប់គ្រងទិន្នន័យបានតែអ្នកមានសិទ្ធិប៉ុណ្ណោះ។",
      usernameLabel: "ឈ្មោះអ្នកប្រើប្រាស់ (Username)",
      passcodeLabel: "លេខកូដសម្ងាត់ (Passcode)",
      signInBtn: "ចូលប្រើទំព័រ Admin",
      invalidCredentials: "ឈ្មោះអ្នកប្រើប្រាស់ ឬលេខកូដសម្ងាត់មិនត្រឹមត្រូវទេ។",
      demoAuthNote: "ការផ្ទៀងផ្ទាត់ Admin ដោយសុវត្ថិភាព (Server Env)",
      quickFillAdmin: "បំពេញ Admin Demo",
      quickFillStaff: "បំពេញ Staff Demo",
      tabs: {
        overview: "ទិដ្ឋភាពទូទៅ & សំណើរង់ចាំ",
        students: "គ្រប់គ្រងទិន្នន័យនិស្សិត",
        rooms: "បន្ទប់ និងគ្រែ (Floors 1–3)",
        system: "នាំចេញ & ប្រព័ន្ធ",
      },
      pendingQueueTitle: "សំណើចុះឈ្មោះដោយខ្លួនឯងពីនិស្សិត (រង់ចាំអនុម័ត)",
      pendingQueueEmpty: "មិនមានសំណើថ្មីកំពុងរង់ចាំការអនុម័តទេ។",
      approveBtn: "អនុម័តចូលស្នាក់នៅ",
      rejectBtn: "បដិសេធ",
      roomMatrixTitle: "តារាងគ្រប់គ្រងបន្ទប់ និងគ្រែទាំង ៣ ជាន់ (Rooms 101–320)",
      roomMatrixSubtitle: "ចុចលើបន្ទប់ណាមួយដើម្បីមើលនិស្សិតស្នាក់នៅ ផ្ទេរបន្ទប់ ឬបញ្ចូលនិស្សិតទៅគ្រែទំនេរ",
      exportCsvBtn: "ទាញយកទិន្នន័យ CSV",
      exportCsvDesc: "នាំចេញបញ្ជីនិស្សិតបច្ចុប្បន្នជាឯកសារ CSV សម្រាប់ Excel/PostgreSQL",
      backendNoteTitle: "ស្ថានភាព Backend & Database",
      backendNoteBody:
        "បច្ចុប្បន្នប្រព័ន្ធរក្សាទុកទិន្នន័យក្នុង Browser LocalStorage (Demo/Local Persistence)។ កិច្ចសន្យា API ត្រូវបានរៀបចំរួចរាល់សម្រាប់ ASP.NET Core C# និង PostgreSQL នៅពេលតភ្ជាប់ Server ពិតប្រាកដ។",
      backendNoteBodyNeon:
        "ប្រព័ន្ធបានតភ្ជាប់ដោយផ្ទាល់ទៅកាន់ Neon Lakebase Postgres តាមរយៈ Neon Functions API។ ទិន្នន័យនិស្សិត ការកក់បន្ទប់/គ្រែ និងការផ្ទៀងផ្ទាត់ Admin ត្រូវបានរក្សាទុកក្នុង PostgreSQL ពិតប្រាកដ។",
      backendModeNeon: "Neon Lakebase Postgres (Live)",
      backendModeLocal: "Browser LocalStorage (Offline/Local)",
    },
  },

  en: {
    langName: "English",
    shortCode: "EN",
    nav: {
      studentManagement: "Student Management",
      studentPortal: "Student Registration",
      adminPage: "Admin Portal",
      home: "Home",
      about: "About Me",
      dormitory3d: "3D Dormitory",
      floors: "Floors 1, 2 & 3",
      rooms: "Room Info",
      roomGallery: "Room Gallery",
      facilities: "Facilities",
      announcements: "Announcements",
      contact: "Contact",
      allSections: "All Sections",
    },
    dashboard: {
      badge: "NUOL Dormitory Hub • Dong Dok Management",
      title: "Student Management Dashboard",
      subtitle:
        "Manage resident records, assign Floors 1–3 rooms and beds, and synchronize live occupancy with the 3D building.",
      apiStatusLocal:
        "Local Browser Persistence • API Contract Ready (ASP.NET Core C# & PostgreSQL)",
      demoDataBadge: "DEMO DATA",
      addStudentBtn: "Add Student",
      resetDemoBtn: "Reset Demo Data",
      clearDemoConfirmTitle: "Reset Demo Data?",
      resetDemoConfirmText:
        "This will restore the initial clearly labeled DEMO DATA student records.",
      confirmReset: "Confirm Reset",
      cancel: "Cancel",
      viewSectionTitle: "Student Directory",
      roleLabel: "Role Access (RBAC)",
      privacyMaskOn: "Mask PII",
      privacyMaskOff: "Show Full PII",
      piiMaskedHint: "Personal student info is masked (PII Protected)",
      adminOnlyHint: "Admin authorization required",
      loadingText: "Loading student records...",
      stats: {
        totalStudents: "Total Students",
        stayingStudents: "Currently Staying",
        checkedOutStudents: "Checked Out",
        availableRooms: "Available Rooms",
        roomsBreakdown: "{empty} empty • {partial} partially free",
        bedsSummary: "{occupied}/{total} beds used • {pending} pending",
        pendingBadge: "{count} pending",
      },
      roles: {
        admin: {
          label: "Administrator",
          desc: "Full CRUD: Add, Edit, Transfer Rooms, and Delete",
        },
        staff: {
          label: "Dormitory Staff",
          desc: "Can Add, Edit, and Transfer Rooms (Delete restricted)",
        },
        viewer: {
          label: "Guest Viewer",
          desc: "Read-only • Masks phone, email, and birth date",
        },
      },
    },
    filters: {
      searchPlaceholder: "Search by name, student ID, room, or phone...",
      floorAll: "All Floors (1–3)",
      floorPrefix: "Floor",
      roomAll: "All Rooms",
      genderAll: "All Genders",
      statusAll: "All Statuses",
      clearFilters: "Clear Filters",
      resultsCount: "Showing {shown} of {total} records",
    },
    table: {
      studentId: "Student ID",
      studentName: "Full Name",
      academic: "Academic Info",
      dormAssignment: "Room & Bed",
      contact: "Contact",
      dates: "Stay Period",
      status: "Status",
      actions: "Actions",
      bedLabel: "Bed",
      floorLabel: "Floor",
      roomLabel: "Room",
      viewBtn: "View",
      editBtn: "Edit",
      transferBtn: "Transfer",
      deleteBtn: "Delete",
      emptyTitle: "No student records match your filters",
      emptySubtitle: "Try adjusting search terms, clearing filters, or adding a new student.",
      addFirstBtn: "Add New Student",
      pageOf: "Page {page} of {totalPages}",
      rowsPerPage: "Rows per page",
      prev: "Prev",
      next: "Next",
    },
    form: {
      addTitle: "Add Student",
      editTitle: "Update Student",
      addSubtitle: "Enter personal, academic, and dormitory bed assignment details",
      editSubtitle: "Update student details, status, or floor/room/bed assignment",
      personalSection: "1. Personal Information",
      academicSection: "2. Academic Information",
      dormitorySection: "3. Dormitory Information",
      studentId: "Student ID",
      studentIdPlaceholder: "e.g. NUOL-2026-011",
      fullName: "Full Name",
      fullNamePlaceholder: "e.g. Sok Channa",
      gender: "Gender",
      dateOfBirth: "Date of Birth",
      nationality: "Nationality",
      nationalityPlaceholder: "e.g. Cambodian / Lao",
      phoneNumber: "Phone Number",
      phonePlaceholder: "+856 20 5550 1234",
      email: "Email",
      emailPlaceholder: "student@nuol.edu.la",
      profilePhoto: "Profile Photo",
      uploadPhoto: "Upload Photo",
      removePhoto: "Remove",
      photoHint: "PNG/JPG up to 2MB",
      university: "University",
      universityPlaceholder: "National University of Laos (NUOL)",
      faculty: "Faculty",
      facultyPlaceholder: "e.g. Faculty of Engineering",
      major: "Major",
      majorPlaceholder: "e.g. Computer Engineering",
      academicYear: "Academic Year",
      yearPrefix: "Year",
      graduateYear: "Graduate",
      scholarshipStatus: "Scholarship Status",
      building: "Building",
      floor: "Floor",
      roomNumber: "Room Number",
      selectRoomPlaceholder: "Select room",
      bedNumber: "Bed Number",
      bedOccupiedTag: "Occupied",
      bedFreeTag: "Free",
      bedCurrentTag: "Current Bed",
      roomCapacityInfo: "Room occupancy: {occupied}/{capacity} beds",
      roomFullWarning: "This room is full! Choose another room or update status.",
      checkInDate: "Check-in Date",
      expectedCheckOutDate: "Expected Check-out Date",
      accommodationStatus: "Accommodation Status",
      saveAdd: "Save Student",
      saveEdit: "Save Changes",
      saving: "Saving...",
      cancel: "Cancel",
    },
    profile: {
      title: "Student Full Profile",
      personalInfo: "Personal Information",
      academicInfo: "Academic Information",
      dormitoryInfo: "Dormitory Assignment",
      viewIn3DBtn: "View Room in 3D",
      editBtn: "Edit Student",
      transferBtn: "Transfer Room",
      deleteBtn: "Delete",
      closeBtn: "Close",
      protectedField: "Protected (PII)",
      createdAt: "Created",
      updatedAt: "Updated",
    },
    deleteDialog: {
      title: "Confirm Student Deletion",
      warning:
        "Are you sure you want to delete this student record? This action cannot be undone.",
      studentSummaryLabel: "Student to Delete",
      roomReleaseNote:
        "Room {room} (Bed {bed}) will immediately become available for reassignment.",
      confirmBtn: "Confirm Delete",
      deletingBtn: "Deleting...",
      cancelBtn: "Cancel",
    },
    transferModal: {
      title: "Transfer Student Room & Bed",
      subtitle: "Reassign floor, room, and bed while validating room capacity",
      currentAssignment: "Current Assignment",
      targetAssignment: "New Assignment",
      reasonLabel: "Transfer Reason (Optional)",
      reasonPlaceholder: "e.g. Moving to Floor 3 quiet study wing",
      confirmTransfer: "Confirm Transfer",
      transferring: "Transferring...",
      cancel: "Cancel",
    },
    roomIntegration: {
      occupiedBy: "Residents Assigned to This Room",
      noOccupants: "This room is currently vacant and ready for assignment.",
      freeBedsLabel: "{free}/{capacity} beds free",
      assignHereBtn: "Assign Student Here",
      transferOccupantBtn: "Transfer",
      viewStudentBtn: "Profile",
      inspectRoomBtn: "Room Residents",
      roomModalTitle: "Room {room} • Floor {floor}",
      commonRoomNotice: "Shared facility / admin room — not assignable for student beds.",
      floorExplorerStudentsLabel: "Assigned Students ({count})",
      bedSlotLabel: "Bed {bed}",
      emptyBedSlot: "Available bed — ready for check-in",
      roomStatusFree: "Free",
      roomStatusPartial: "Partial",
      roomStatusFull: "Full",
      roomStatusShared: "Shared",
    },
    enums: {
      gender: {
        male: "Male",
        female: "Female",
        other: "Other",
      },
      scholarship: {
        full: "Full Scholarship",
        partial: "Partial Scholarship",
        self_funded: "Self-Funded",
      },
      status: {
        staying: "Staying",
        checked_out: "Checked Out",
        pending: "Pending Check-in",
      },
    },
    validation: {
      required: "This field is required",
      invalidEmail: "Please enter a valid email address",
      invalidPhone: "Phone number must be 8–15 digits (e.g. +856 20 5550 1234)",
      invalidDob: "Invalid date of birth",
      dobAgeRange: "Student age must be between 15 and 65 years",
      invalidDate: "Invalid date",
      checkoutAfterCheckin: "Expected check-out date must be after check-in date",
      duplicateStudentId: "This Student ID already exists",
      invalidRoomForFloor: "Selected room does not belong to the chosen floor",
      commonRoomNotAllowed: "Shared/common rooms cannot have student beds assigned",
      bedExceedsCapacity: "Selected bed exceeds this room's bed capacity",
      bedAlreadyOccupied: "This bed is already occupied by another student",
      roomCapacityOverflow: "Room capacity is full; cannot assign another student",
      photoTooLarge: "Photo must be smaller than 2MB",
      photoInvalidType: "Please upload an image file (JPG, PNG, WEBP)",
      unauthorized: "You do not have permission for this action (RBAC)",
    },
    notifications: {
      createSuccessTitle: "Student Added",
      createSuccessMsg: "{name} assigned to Room {room}, Bed {bed}.",
      updateSuccessTitle: "Student Updated",
      updateSuccessMsg: "Saved changes for {name}.",
      deleteSuccessTitle: "Student Deleted",
      deleteSuccessMsg: "Deleted {name} and freed Room {room}.",
      transferSuccessTitle: "Room Transferred",
      transferSuccessMsg: "Moved {name} to Room {room}, Bed {bed}.",
      resetSuccessTitle: "Demo Data Restored",
      resetSuccessMsg: "Restored initial DEMO DATA records.",
      selfRegSuccessTitle: "Registration Submitted",
      selfRegSuccessMsg: "{name} registered for Room {room} (Bed {bed}) and is pending Admin approval.",
      approveSuccessTitle: "Application Approved",
      approveSuccessMsg: "Approved {name} for Room {room}.",
      rejectSuccessTitle: "Application Rejected",
      rejectSuccessMsg: "Removed application for {name} and freed the reserved bed.",
      errorTitle: "Action Failed",
    },
    studentPortal: {
      badge: "Public Student Portal (Users)",
      title: "Student Self-Registration Form",
      subtitle:
        "Students can fill out their own personal, academic, and dormitory room/bed details directly. Submissions enter Pending Approval for Admin verification.",
      privacyBanner:
        "Privacy Notice: The public User page never exposes other students' personal data. Full records and management tools live exclusively on the separate Admin Page.",
      openFormBtn: "Fill Student Registration Form",
      closeFormBtn: "Collapse Form",
      submitSelfRegBtn: "Submit My Registration",
      pendingApprovalTag: "Pending Admin Approval",
      pendingApprovalNote:
        "Self-submitted records automatically start as Pending Check-in until reviewed and approved by Dormitory Admin.",
      receiptTitle: "Registration Submitted Successfully!",
      receiptSubtitle:
        "Your selected bed is temporarily reserved. Keep your Student ID below for Admin verification.",
      registerAnotherBtn: "Register Another Student",
      adminShortcutLabel: "Dormitory Administrators",
      openAdminPageBtn: "Open Separate Admin Page",
      floorSummaryTitle: "Live 3-Bed Suite Availability",
      freeBedsMetric: "Free Beds Available",
      freeRoomsMetric: "Rooms With Open Beds",
      registerBedBtn: "Register for This Room",
    },
    adminPage: {
      portalTitle: "Dormitory Admin Portal",
      portalSubtitle: "Dedicated administrator workspace separated from public Users for student data & room management",
      backToUserSite: "Back to User Site",
      signOutBtn: "Sign Out",
      loginTitle: "Administrator Sign In",
      loginSubtitle:
        "Separated from the public User view to protect student PII and restrict CRUD operations to authorized dormitory administrators.",
      usernameLabel: "Username",
      passcodeLabel: "Passcode",
      signInBtn: "Enter Admin Page",
      invalidCredentials: "Invalid administrator username or passcode.",
      demoAuthNote: "Server-Verified Admin Credentials",
      quickFillAdmin: "Use Demo Admin",
      quickFillStaff: "Use Demo Staff",
      tabs: {
        overview: "Overview & Approvals",
        students: "Student Data Management",
        rooms: "Rooms & Beds (Floors 1–3)",
        system: "Export & System",
      },
      pendingQueueTitle: "Pending Student Self-Registrations",
      pendingQueueEmpty: "No pending student applications right now.",
      approveBtn: "Approve Check-in",
      rejectBtn: "Reject",
      roomMatrixTitle: "Floors 1–3 Room & Bed Matrix (Rooms 101–320)",
      roomMatrixSubtitle: "Click any room to view resident details, transfer students, or assign an empty bed",
      exportCsvBtn: "Export CSV",
      exportCsvDesc: "Download current student records as a sanitized CSV file",
      backendNoteTitle: "Persistence & API Status",
      backendNoteBody:
        "Currently persisted in browser LocalStorage (with DEMO DATA seed records). REST API contracts are ready for ASP.NET Core C# & PostgreSQL when connected.",
      backendNoteBodyNeon:
        "Connected live to Neon Lakebase Postgres via Neon Functions. All student records, room/bed occupancy, and admin sessions persist directly in PostgreSQL.",
      backendModeNeon: "Neon Lakebase Postgres (Live)",
      backendModeLocal: "Browser LocalStorage (Local)",
    },
  },

  lo: {
    langName: "ລາວ",
    shortCode: "LO",
    nav: {
      studentManagement: "ຈັດການຂໍ້ມູນນັກສຶກສາ",
      studentPortal: "ລົງທະບຽນນັກສຶກສາ",
      adminPage: "ໜ້າ Admin",
      home: "Home",
      about: "About Me",
      dormitory3d: "3D Dormitory",
      floors: "Floors 1, 2 & 3",
      rooms: "Room Info",
      roomGallery: "Room Gallery",
      facilities: "Facilities",
      announcements: "Announcements",
      contact: "Contact",
      allSections: "All Sections",
    },
    dashboard: {
      badge: "ລະບົບຄຸ້ມຄອງຫໍພັກ ມຊ • ວິທະຍາເຂດດົງໂດກ",
      title: "ຈັດການຂໍ້ມູນນັກສຶກສາ",
      subtitle:
        "ຄຸ້ມຄອງຂໍ້ມູນນັກສຶກສາ ຈັດສັນຫ້ອງ ແລະ ຕຽງນອນຊັ້ນ 1–3 ເຊື່ອມຕໍ່ໂດຍກົງກັບອາຄານ 3D",
      apiStatusLocal:
        "ບັນທຶກໃນບຣາວເຊີ (Local) • ກຽມພ້ອມສຳລັບ ASP.NET Core C# & PostgreSQL",
      demoDataBadge: "DEMO DATA",
      addStudentBtn: "ເພີ່ມຂໍ້ມູນນັກສຶກສາ",
      resetDemoBtn: "ກູ້ຄືນຂໍ້ມູນຕົວຢ່າງ",
      clearDemoConfirmTitle: "ກູ້ຄືນຂໍ້ມູນຕົວຢ່າງ?",
      resetDemoConfirmText:
        "ການດຳເນີນການນີ້ຈະກູ້ຄືນລາຍຊື່ນັກສຶກສາ DEMO DATA ເບື້ອງຕົ້ນ.",
      confirmReset: "ຢືນຢັນ",
      cancel: "ຍົກເລີກ",
      viewSectionTitle: "ຕາຕະລາງຂໍ້ມູນນັກສຶກສາ",
      roleLabel: "ສິດການນຳໃຊ້ (RBAC)",
      privacyMaskOn: "ເຊື່ອງຂໍ້ມູນສ່ວນຕົວ",
      privacyMaskOff: "ສະແດງຂໍ້ມູນເຕັມ",
      piiMaskedHint: "ຂໍ້ມູນສ່ວນຕົວຖືກປົກປ້ອງ (PII Protected)",
      adminOnlyHint: "ຕ້ອງການສິດຜູ້ດູແລລະບົບ",
      loadingText: "ກຳລັງໂຫຼດຂໍ້ມູນນັກສຶກສາ...",
      stats: {
        totalStudents: "ນັກສຶກສາທັງໝົດ",
        stayingStudents: "ກຳລັງພັກເຊົາ",
        checkedOutStudents: "ຍ້າຍອອກແລ້ວ",
        availableRooms: "ຫ້ອງວ່າງທີ່ຍັງເຫຼືອ",
        roomsBreakdown: "ວ່າງທັງໝົດ {empty} • ມີຕຽງວ່າງ {partial}",
        bedsSummary: "ຕຽງໃຊ້ແລ້ວ {occupied}/{total} • ລໍຖ້າ {pending}",
        pendingBadge: "ລໍຖ້າ {count}",
      },
      roles: {
        admin: {
          label: "ຜູ້ດູແລລະບົບ (Admin)",
          desc: "ສິດເຕັມ: ເພີ່ມ ແກ້ໄຂ ຍ້າຍຫ້ອງ ແລະ ລຶບ",
        },
        staff: {
          label: "ພະນັກງານ (Staff)",
          desc: "ເພີ່ມ ແກ້ໄຂ ແລະ ຍ້າຍຫ້ອງໄດ້ (ລຶບບໍ່ໄດ້)",
        },
        viewer: {
          label: "ຜູ້ເຂົ້າຊົມ (Viewer)",
          desc: "ເບິ່ງຢ່າງດຽວ • ເຊື່ອງເບີໂທ ອີເມວ ແລະ ວັນເກີດ",
        },
      },
    },
    filters: {
      searchPlaceholder: "ຄົ້ນຫາຕາມຊື່, ລະຫັດນັກສຶກສາ, ເລກຫ້ອງ ຫຼື ເບີໂທ...",
      floorAll: "ທຸກຊັ້ນ (1–3)",
      floorPrefix: "ຊັ້ນ",
      roomAll: "ທຸກຫ້ອງ",
      genderAll: "ທຸກເພດ",
      statusAll: "ທຸກສະຖານະ",
      clearFilters: "ລ້າງຕົວກອງ",
      resultsCount: "ສະແດງ {shown} ຈາກ {total} ຄົນ",
    },
    table: {
      studentId: "ລະຫັດນັກສຶກສາ",
      studentName: "ຊື່ ແລະ ນາມສະກຸນ",
      academic: "ຂໍ້ມູນການສຶກສາ",
      dormAssignment: "ຫ້ອງ ແລະ ຕຽງ",
      contact: "ຕິດຕໍ່",
      dates: "ວັນທີພັກເຊົາ",
      status: "ສະຖານະ",
      actions: "ຈັດການ",
      bedLabel: "ຕຽງ",
      floorLabel: "ຊັ້ນ",
      roomLabel: "ຫ້ອງ",
      viewBtn: "ເບິ່ງ",
      editBtn: "ແກ້ໄຂ",
      transferBtn: "ຍ້າຍ",
      deleteBtn: "ລຶບ",
      emptyTitle: "ບໍ່ພົບຂໍ້ມູນນັກສຶກສາທີ່ຕົງກັນ",
      emptySubtitle: "ລອງປ່ຽນຄຳຄົ້ນຫາ, ລ້າງຕົວກອງ ຫຼື ເພີ່ມນັກສຶກສາໃໝ່.",
      addFirstBtn: "ເພີ່ມນັກສຶກສາໃໝ່",
      pageOf: "ໜ້າ {page} ຈາກ {totalPages}",
      rowsPerPage: "ແຖວຕໍ່ໜ້າ",
      prev: "ກ່ອນໜ້າ",
      next: "ຕໍ່ໄປ",
    },
    form: {
      addTitle: "ເພີ່ມຂໍ້ມູນນັກສຶກສາ",
      editTitle: "ແກ້ໄຂຂໍ້ມູນນັກສຶກສາ",
      addSubtitle: "ປ້ອນຂໍ້ມູນສ່ວນຕົວ, ການສຶກສາ ແລະ ການຈັດສັນຫ້ອງພັກ",
      editSubtitle: "ອັບເດດຂໍ້ມູນນັກສຶກສາ ແລະ ການຈັດສັນຫ້ອງ/ຕຽງ",
      personalSection: "1. ຂໍ້ມູນສ່ວນຕົວ",
      academicSection: "2. ຂໍ້ມູນການສຶກສາ",
      dormitorySection: "3. ຂໍ້ມູນຫໍພັກ",
      studentId: "ລະຫັດນັກສຶກສາ",
      studentIdPlaceholder: "ຕົວຢ່າງ NUOL-2026-011",
      fullName: "ຊື່ ແລະ ນາມສະກຸນ",
      fullNamePlaceholder: "ຕົວຢ່າງ ສຸກ ດາລາ",
      gender: "ເພດ",
      dateOfBirth: "ວັນເດືອນປີເກີດ",
      nationality: "ສັນຊາດ",
      nationalityPlaceholder: "ຕົວຢ່າງ ລາວ / ກຳປູເຈຍ",
      phoneNumber: "ເບີໂທລະສັບ",
      phonePlaceholder: "+856 20 5550 1234",
      email: "ອີເມວ",
      emailPlaceholder: "student@nuol.edu.la",
      profilePhoto: "ຮູບພາບນັກສຶກສາ",
      uploadPhoto: "ອັບໂຫຼດຮູບ",
      removePhoto: "ລຶບຮູບ",
      photoHint: "PNG/JPG ບໍ່ເກີນ 2MB",
      university: "ມະຫາວິທະຍາໄລ",
      universityPlaceholder: "National University of Laos (NUOL)",
      faculty: "ຄະນະວິຊາ",
      facultyPlaceholder: "ຕົວຢ່າງ ຄະນະວິສະວະກຳສາດ",
      major: "ສາຂາວິຊາ",
      majorPlaceholder: "ຕົວຢ່າງ ວິສະວະກຳຄອມພິວເຕີ",
      academicYear: "ປີຮຽນ",
      yearPrefix: "ປີທີ",
      graduateYear: "ປະລິນຍາໂທ/ເອກ",
      scholarshipStatus: "ສະຖານະທຶນການສຶກສາ",
      building: "ອາຄານ",
      floor: "ຊັ້ນ",
      roomNumber: "ເລກຫ້ອງ",
      selectRoomPlaceholder: "ເລືອກຫ້ອງ",
      bedNumber: "ເລກຕຽງ",
      bedOccupiedTag: "ມີຄົນຢູ່",
      bedFreeTag: "ວ່າງ",
      bedCurrentTag: "ຕຽງປັດຈຸບັນ",
      roomCapacityInfo: "ຄວາມຈຸຫ້ອງ: {occupied}/{capacity} ຕຽງ",
      roomFullWarning: "ຫ້ອງນີ້ເຕັມແລ້ວ! ກະລຸນາເລືອກຫ້ອງອື່ນ.",
      checkInDate: "ວັນທີເຂົ້າພັກ",
      expectedCheckOutDate: "ວັນທີຄາດວ່າຈະອອກ",
      accommodationStatus: "ສະຖານະການພັກເຊົາ",
      saveAdd: "ບັນທຶກນັກສຶກສາ",
      saveEdit: "ບັນທຶກການແກ້ໄຂ",
      saving: "ກຳລັງບັນທຶກ...",
      cancel: "ຍົກເລີກ",
    },
    profile: {
      title: "ປະຫວັດນັກສຶກສາລະອຽດ",
      personalInfo: "ຂໍ້ມູນສ່ວນຕົວ",
      academicInfo: "ຂໍ້ມູນການສຶກສາ",
      dormitoryInfo: "ຂໍ້ມູນຫໍພັກ",
      viewIn3DBtn: "ເບິ່ງຫ້ອງໃນ 3D",
      editBtn: "ແກ້ໄຂ",
      transferBtn: "ຍ້າຍຫ້ອງ",
      deleteBtn: "ລຶບ",
      closeBtn: "ປິດ",
      protectedField: "ປົກປ້ອງ (PII)",
      createdAt: "ສ້າງເມື່ອ",
      updatedAt: "ອັບເດດເມື່ອ",
    },
    deleteDialog: {
      title: "ຢືນຢັນການລຶບຂໍ້ມູນນັກສຶກສາ",
      warning:
        "ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບຂໍ້ມູນນັກສຶກສານີ້? ການກະທຳນີ້ບໍ່ສາມາດຍ້ອນກັບໄດ້.",
      studentSummaryLabel: "ນັກສຶກສາທີ່ຈະລຶບ",
      roomReleaseNote:
        "ຫ້ອງ {room} (ຕຽງ {bed}) ຈະກັບມາວ່າງທັນທີ.",
      confirmBtn: "ຢືນຢັນການລຶບ",
      deletingBtn: "ກຳລັງລຶບ...",
      cancelBtn: "ຍົກເລີກ",
    },
    transferModal: {
      title: "ຍ້າຍຫ້ອງ ແລະ ຕຽງນອນ",
      subtitle: "ປ່ຽນຊັ້ນ, ຫ້ອງ ຫຼື ຕຽງຂອງນັກສຶກສາໂດຍກວດສອບຄວາມຈຸຫ້ອງ",
      currentAssignment: "ຫ້ອງພັກປັດຈຸບັນ",
      targetAssignment: "ຫ້ອງພັກໃໝ່",
      reasonLabel: "ເຫດຜົນການຍ້າຍ (ຖ້າມີ)",
      reasonPlaceholder: "ຕົວຢ່າງ ຍ້າຍໄປຊັ້ນ 3 ເພື່ອອ່ານໜັງສື",
      confirmTransfer: "ຢືນຢັນການຍ້າຍ",
      transferring: "ກຳລັງຍ້າຍ...",
      cancel: "ຍົກເລີກ",
    },
    roomIntegration: {
      occupiedBy: "ນັກສຶກສາທີ່ພັກໃນຫ້ອງນີ້",
      noOccupants: "ຫ້ອງນີ້ວ່າງຢູ່ ແລະ ພ້ອມຈັດສັນ.",
      freeBedsLabel: "ຕຽງວ່າງ {free}/{capacity}",
      assignHereBtn: "ຈັດສັນນັກສຶກສາເຂົ້າຫ້ອງນີ້",
      transferOccupantBtn: "ຍ້າຍ",
      viewStudentBtn: "ປະຫວັດ",
      inspectRoomBtn: "ຂໍ້ມູນຜູ້ພັກໃນຫ້ອງ",
      roomModalTitle: "ຫ້ອງ {room} • ຊັ້ນ {floor}",
      commonRoomNotice: "ຫ້ອງສ່ວນລວມ/ຫ້ອງການ ບໍ່ສາມາດຈັດສັນຕຽງນັກສຶກສາໄດ້.",
      floorExplorerStudentsLabel: "ນັກສຶກສາໃນຫ້ອງ ({count})",
      bedSlotLabel: "ຕຽງ {bed}",
      emptyBedSlot: "ຕຽງວ່າງ — ສາມາດເພີ່ມນັກສຶກສາໄດ້",
      roomStatusFree: "ວ່າງ",
      roomStatusPartial: "ຍັງມີຕຽງ",
      roomStatusFull: "ເຕັມ",
      roomStatusShared: "ສ່ວນລວມ",
    },
    enums: {
      gender: {
        male: "ຊາຍ",
        female: "ຍິງ",
        other: "ອື່ນໆ",
      },
      scholarship: {
        full: "ທຶນເຕັມ",
        partial: "ທຶນບາງສ່ວນ",
        self_funded: "ທຶນສ່ວນຕົວ",
      },
      status: {
        staying: "ກຳລັງພັກເຊົາ",
        checked_out: "ຍ້າຍອອກແລ້ວ",
        pending: "ລໍຖ້າເຂົ້າພັກ",
      },
    },
    validation: {
      required: "ກະລຸນາປ້ອນຂໍ້ມູນນີ້",
      invalidEmail: "ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ",
      invalidPhone: "ເບີໂທຕ້ອງມີ 8–15 ຕົວເລກ (ຕົວຢ່າງ +856 20 5550 1234)",
      invalidDob: "ວັນເດືອນປີເກີດບໍ່ຖືກຕ້ອງ",
      dobAgeRange: "ອາຍຸນັກສຶກສາຕ້ອງຢູ່ລະຫວ່າງ 15 ຫາ 65 ປີ",
      invalidDate: "ວັນທີບໍ່ຖືກຕ້ອງ",
      checkoutAfterCheckin: "ວັນທີຄາດວ່າຈະອອກຕ້ອງຫຼັງວັນທີເຂົ້າພັກ",
      duplicateStudentId: "ລະຫັດນັກສຶກສານີ້ມີຢູ່ແລ້ວ",
      invalidRoomForFloor: "ເລກຫ້ອງບໍ່ຕົງກັບຊັ້ນທີ່ເລືອກ",
      commonRoomNotAllowed: "ບໍ່ສາມາດຈັດສັນນັກສຶກສາເຂົ້າຫ້ອງສ່ວນລວມໄດ້",
      bedExceedsCapacity: "ເລກຕຽງເກີນຄວາມຈຸຂອງຫ້ອງນີ້",
      bedAlreadyOccupied: "ຕຽງນີ້ມີນັກສຶກສາພັກຢູ່ແລ້ວ",
      roomCapacityOverflow: "ຫ້ອງນີ້ເຕັມຄວາມຈຸແລ້ວ",
      photoTooLarge: "ຮູບພາບຕ້ອງນ້ອຍກວ່າ 2MB",
      photoInvalidType: "ກະລຸນາເລືອກໄຟລ໌ຮູບພາບ (JPG, PNG, WEBP)",
      unauthorized: "ທ່ານບໍ່ມີສິດດຳເນີນການນີ້ (RBAC)",
    },
    notifications: {
      createSuccessTitle: "ເພີ່ມສຳເລັດ",
      createSuccessMsg: "ຈັດສັນ {name} ເຂົ້າຫ້ອງ {room} ຕຽງ {bed} ແລ້ວ.",
      updateSuccessTitle: "ແກ້ໄຂສຳເລັດ",
      updateSuccessMsg: "ບັນທຶກການປ່ຽນແປງຂອງ {name} ແລ້ວ.",
      deleteSuccessTitle: "ລຶບສຳເລັດ",
      deleteSuccessMsg: "ລຶບ {name} ແລະ ປ່ອຍຫ້ອງ {room} ວ່າງແລ້ວ.",
      transferSuccessTitle: "ຍ້າຍຫ້ອງສຳເລັດ",
      transferSuccessMsg: "ຍ້າຍ {name} ໄປຫ້ອງ {room} ຕຽງ {bed} ແລ້ວ.",
      resetSuccessTitle: "ກູ້ຄືນຂໍ້ມູນສຳເລັດ",
      resetSuccessMsg: "ກູ້ຄືນຂໍ້ມູນຕົວຢ່າງ DEMO DATA ແລ້ວ.",
      selfRegSuccessTitle: "ສົ່ງຂໍ້ມູນລົງທະບຽນສຳເລັດ",
      selfRegSuccessMsg: "ບັນທຶກ {name} ສຳລັບຫ້ອງ {room} (ຕຽງ {bed}) ແລ້ວ ແລະ ກຳລັງລໍຖ້າ Admin ອະນຸມັດ.",
      approveSuccessTitle: "ອະນຸມັດສຳເລັດ",
      approveSuccessMsg: "ອະນຸມັດໃຫ້ {name} ເຂົ້າພັກຫ້ອງ {room} ແລ້ວ.",
      rejectSuccessTitle: "ປະຕິເສດຄຳຮ້ອງແລ້ວ",
      rejectSuccessMsg: "ລຶບຄຳຮ້ອງຂອງ {name} ແລະ ປ່ອຍຕຽງວ່າງແລ້ວ.",
      errorTitle: "ເກີດຂໍ້ຜິດພາດ",
    },
    studentPortal: {
      badge: "ຊ່ອງທາງລົງທະບຽນສຳລັບນັກສຶກສາ (User Portal)",
      title: "ປ້ອນຂໍ້ມູນນັກສຶກສາດ້ວຍຕົນເອງ",
      subtitle:
        "ນັກສຶກສາສາມາດປ້ອນຂໍ້ມູນສ່ວນຕົວ, ການສຶກສາ ແລະ ເລືອກຊັ້ນ, ຫ້ອງ ແລະ ຕຽງວ່າງດ້ວຍຕົນເອງ. ຄຳຮ້ອງຈະຖືກສົ່ງໄປຫາ Admin ເພື່ອກວດສອບ.",
      privacyBanner:
        "ຄວາມປອດໄພຂໍ້ມູນ: ໜ້າ User ສາທາລະນະຈະບໍ່ສະແດງຂໍ້ມູນສ່ວນຕົວຂອງນັກສຶກສາຄົນອື່ນ. ການຈັດການຂໍ້ມູນທັງໝົດຢູ່ໃນໜ້າ Admin ແຍກຕ່າງຫາກ.",
      openFormBtn: "ປ້ອນຂໍ້ມູນລົງທະບຽນ",
      closeFormBtn: "ຫຍໍ້ແບບຟອມ",
      submitSelfRegBtn: "ສົ່ງຂໍ້ມູນລົງທະບຽນ",
      pendingApprovalTag: "ລໍຖ້າ Admin ອະນຸມັດ",
      pendingApprovalNote:
        "ຂໍ້ມູນທີ່ສົ່ງດ້ວຍຕົນເອງຈະຖືກຕັ້ງເປັນ «ລໍຖ້າເຂົ້າພັກ» ໂດຍອັດຕະໂນມັດ ຈົນກວ່າ Admin ຈະອະນຸມັດ.",
      receiptTitle: "ສົ່ງຂໍ້ມູນລົງທະບຽນສຳເລັດ!",
      receiptSubtitle:
        "ຕຽງຂອງທ່ານຖືກຈອງຊົ່ວຄາວແລ້ວ. ກະລຸນາເກັບລະຫັດນັກສຶກສາຂ້າງລຸ່ມໄວ້ຕິດຕໍ່ Admin.",
      registerAnotherBtn: "ລົງທະບຽນນັກສຶກສາຄົນອື່ນ",
      adminShortcutLabel: "ສຳລັບຜູ້ດູແລຫໍພັກ",
      openAdminPageBtn: "ເຂົ້າໄປໜ້າ Admin ແຍກຕ່າງຫາກ",
      floorSummaryTitle: "ສະຖານະຫ້ອງ 3-Bed Suite ທີ່ຍັງວ່າງ",
      freeBedsMetric: "ຕຽງວ່າງທັງໝົດ",
      freeRoomsMetric: "ຫ້ອງທີ່ຍັງມີຕຽງວ່າງ",
      registerBedBtn: "ລົງທະບຽນເຂົ້າຫ້ອງນີ້",
    },
    adminPage: {
      portalTitle: "ສູນຈັດການຂໍ້ມູນ Admin (Admin Portal)",
      portalSubtitle: "ໜ້າແຍກຕ່າງຫາກຈາກ Users ສຳລັບຈັດການຂໍ້ມູນນັກສຶກສາ ແລະ ອະນຸມັດຫ້ອງພັກ",
      backToUserSite: "ກັບໄປໜ້າ Users",
      signOutBtn: "ອອກຈາກລະບົບ",
      loginTitle: "ເຂົ້າສູ່ລະບົບໜ້າ Admin",
      loginSubtitle:
        "ໜ້ານີ້ແຍກອອກຈາກໜ້າ Users ເພື່ອປົກປ້ອງຂໍ້ມູນສ່ວນຕົວນັກສຶກສາ ແລະ ຈຳກັດສິດການແກ້ໄຂໃຫ້ສະເພາະຜູ້ດູແລ.",
      usernameLabel: "ຊື່ຜູ້ໃຊ້ (Username)",
      passcodeLabel: "ລະຫັດຜ່ານ (Passcode)",
      signInBtn: "ເຂົ້າໜ້າ Admin",
      invalidCredentials: "ຊື່ຜູ້ໃຊ້ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ.",
      demoAuthNote: "ການຢັ້ງຢືນ Admin ຜ່ານ Server Env",
      quickFillAdmin: "ໃຊ້ Demo Admin",
      quickFillStaff: "ໃຊ້ Demo Staff",
      tabs: {
        overview: "ພາບລວມ & ຄຳຮ້ອງລໍຖ້າ",
        students: "ຈັດການຂໍ້ມູນນັກສຶກສາ",
        rooms: "ຫ້ອງ ແລະ ຕຽງ (ຊັ້ນ 1–3)",
        system: "ສົ່ງອອກ & ລະບົບ",
      },
      pendingQueueTitle: "ຄຳຮ້ອງລົງທະບຽນດ້ວຍຕົນເອງຈາກນັກສຶກສາ",
      pendingQueueEmpty: "ບໍ່ມີຄຳຮ້ອງໃໝ່ທີ່ລໍຖ້າອະນຸມັດ.",
      approveBtn: "ອະນຸມັດເຂົ້າພັກ",
      rejectBtn: "ປະຕິເສດ",
      roomMatrixTitle: "ຕາຕະລາງຫ້ອງ ແລະ ຕຽງທັງ 3 ຊັ້ນ (Rooms 101–320)",
      roomMatrixSubtitle: "ກົດໃສ່ຫ້ອງໃດໜຶ່ງເພື່ອເບິ່ງຜູ້ພັກ, ຍ້າຍຫ້ອງ ຫຼື ຈັດສັນຕຽງວ່າງ",
      exportCsvBtn: "ດາວໂຫຼດ CSV",
      exportCsvDesc: "ສົ່ງອອກລາຍຊື່ນັກສຶກສາເປັນໄຟລ໌ CSV",
      backendNoteTitle: "ສະຖານະ Persistence & API",
      backendNoteBody:
        "ປະຈຸບັນບັນທຶກໃນ Browser LocalStorage (Demo Data). ໂຄງສ້າງ API ກຽມພ້ອມສຳລັບ ASP.NET Core C# & PostgreSQL.",
      backendNoteBodyNeon:
        "ເຊື່ອມຕໍ່ໂດຍກົງກັບ Neon Lakebase Postgres ຜ່ານ Neon Functions API. ຂໍ້ມູນນັກສຶກສາ ແລະ ສະຖານະຫ້ອງ/ຕຽງຖືກບັນທຶກໃນ PostgreSQL ຈິງ.",
      backendModeNeon: "Neon Lakebase Postgres (Live)",
      backendModeLocal: "Browser LocalStorage (Local)",
    },
  },
};

export function interpolate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    key in vars ? String(vars[key]) : `{${key}}`
  );
}
