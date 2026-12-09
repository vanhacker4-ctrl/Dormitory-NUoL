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
    bedsFreeCount: string;
    roomsFreeCount: string;
    registerBedBtn: string;
    tabRegister: string;
    tabRequests: string;
    tabPush: string;
  };
  adminPage: {
    portalTitle: string;
    portalSubtitle: string;
    backToUserSite: string;
    signOutBtn: string;
    loginTitle: string;
    loginSubtitle: string;
    loginHint: string;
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
  site: {
    brandTitle: string;
    brandSubtitle: string;
    allSectionsCount: string;
    scrollSyncBtn: string;
    resumeScrollSyncTitle: string;
    hidePanelsTitle: string;
    showPanelsTitle: string;
    lightMode: string;
    darkMode: string;
    navDrawerTitle: string;
    languageLabel: string;
    resumeScrollSync: string;
    hero: {
      badge: string;
      titlePrimary: string;
      titleAccent: string;
      subtitle: string;
      desc1: string;
      desc2: string;
      cta3d: string;
      ctaFloors: string;
      ctaRooms: string;
      scrollHint: string;
    };
    about: {
      badge: string;
      locationTag: string;
      title: string;
      p1: string;
      p2: string;
      tags: [string, string, string];
    };
    dormitory3d: {
      badge: string;
      framePrefix: string;
      title: string;
      customFrameDesc: string;
      scrubFrame: string;
      syncedWithScroll: string;
      sampleRoomTitle: string;
    };
    floors: {
      badge: string;
      floorPrefix: string;
      allFilter: string;
      availableFilter: string;
      occupiedFilter: string;
      roomDetailsLink: string;
    };
    rooms: {
      badge: string;
      roomsWithOpenBedsCount: string;
      freeBadge: string;
      specHeader: string;
      viewIn3d: string;
      interiorPhotos: string;
      inquireBook: string;
      supportTitle: string;
      costLabel: string;
      costValue: string;
      eligibilityLabel: string;
      eligibilityValue: string;
      supportLabel: string;
      supportValue: string;
      bedStatusTitle: string;
      roomsWithOpenBedsLabel: string;
      occupiedFullLabel: string;
      noneLabel: string;
      sizeLabel: string;
      capacityLabel: string;
      furnishingsTitle: string;
    };
    gallery: {
      badge: string;
      title: string;
      photoLabel: string;
      zoomPhoto: string;
      dimensionsLabel: string;
      viewCutaway: string;
      askBook: string;
    };
    facilities: {
      badge: string;
      title: string;
    };
    announcements: {
      badge: string;
      noticeSingular: string;
      noticePlural: string;
      allTab: string;
      importantTab: string;
      utilitiesTab: string;
      communityTab: string;
      readDetails: string;
      closeBtn: string;
    };
    contact: {
      badge: string;
      campusTag: string;
      title: string;
      namePlaceholder: string;
      contactPlaceholder: string;
      messagePlaceholder: string;
      validationError: string;
      submitSuccess: string;
      sendBtn: string;
      footerBrand: string;
      backToTop: string;
    };
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationMessages> = {
  km: {
    langName: "ខ្មែរ",
    shortCode: "KH",
    nav: {
      studentManagement: "គ្រប់គ្រងទិន្នន័យនិស្សិត",
      studentPortal: "ចុះឈ្មោះនិស្សិតអាហារូបករណ៍",
      adminPage: "ទំព័រ Admin",
      home: "ទំព័រដើម",
      about: "អំពីខ្ញុំ",
      dormitory3d: "អន្តេវាសិកដ្ឋាន 3D",
      floors: "ជាន់ទី ១–៣",
      rooms: "ព័ត៌មានបន្ទប់",
      roomGallery: "រូបភាពបន្ទប់",
      facilities: "សេវាកម្ម និងសម្ភារៈ",
      announcements: "សេចក្ដីជូនដំណឹង",
      contact: "ទំនាក់ទំនង",
      allSections: "គ្រប់ផ្នែក",
    },
    dashboard: {
      badge: "អន្តេវាសិកដ្ឋាននិស្សិតអាហារូបករណ៍កម្ពុជា • ដុងដុក",
      title: "គ្រប់គ្រងទិន្នន័យនិស្សិត",
      subtitle:
        "គ្រប់គ្រងព័ត៌មាននិស្សិត កំណត់បន្ទប់ និងគ្រែស្នាក់នៅជាន់ទី ១–៣ ដោយភ្ជាប់ផ្ទាល់ជាមួយអគារ 3D",
      apiStatusLocal:
        "រក្សាទុកក្នុងកម្មវិធី (Local Persistence) • ទិន្នន័យសាកល្បង",
      demoDataBadge: "DEMO DATA",
      addStudentBtn: "បញ្ចូលទិន្នន័យនិស្សិត",
      resetDemoBtn: "ស្ដារទិន្នន័យសាកល្បង",
      clearDemoConfirmTitle: "ស្ដារទិន្នន័យសាកល្បងឡើងវិញ?",
      resetDemoConfirmText:
        "សកម្មភាពនេះនឹងកំណត់បញ្ជីនិស្សិតទៅជាទិន្នន័យសាកល្បងដើមវិញ។",
      confirmReset: "បាទ/ចាស ស្ដារឡើងវិញ",
      cancel: "បោះបង់",
      viewSectionTitle: "បញ្ជីទិន្នន័យនិស្សិត",
      roleLabel: "សិទ្ធិប្រើប្រាស់",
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
        leader: {
          label: "ប្រធាននិស្សិត (Student Leader)",
          desc: "ពិនិត្យសំណើនិស្សិត និងផ្ញើការជូនដំណឹងតាមសិទ្ធិ RBAC",
        },
        viewer: {
          label: "អ្នកមើល (Viewer)",
          desc: "សម្រាប់មើលប៉ុណ្ណោះ • លាក់លេខទូរស័ព្ទ អ៊ីមែល និងថ្ងៃខែឆ្នាំកំណើត",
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
        "សូមសាកល្បងប្ដូរពាក្យស្វែងរក តម្រង ឬបន្ថែមទិន្នន័យនិស្សិតថ្មី។",
      addFirstBtn: "បញ្ចូលទិន្នន័យនិស្សិតថ្មី",
      pageOf: "ទំព័រ {page} នៃ {totalPages}",
      rowsPerPage: "ចំនួនជួរក្នុង ១ ទំព័រ",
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
      nationalityPlaceholder: "ឧ. ខ្មែរ (Cambodian)",
      phoneNumber: "លេខទូរស័ព្ទ",
      phonePlaceholder: "+856 20 5550 1234",
      email: "អ៊ីមែល",
      emailPlaceholder: "student@nuol.edu.la",
      profilePhoto: "រូបថតនិស្សិត",
      uploadPhoto: "ជ្រើសរើសរូបថត",
      removePhoto: "ដករូបចេញ",
      photoHint: "JPG, PNG, WEBP រហូតដល់ 2MB",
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
      roomFullWarning: "បន្ទប់នេះពេញហើយ! សូមជ្រើសរើសបន្ទប់ផ្សេង ឬប្ដូរស្ថានភាព។",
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
        "គ្រែស្នាក់នៅក្នុងបន្ទប់ {room} (គ្រែ {bed}) នឹងបើកឱ្យទំនេរវិញភ្លាមៗ។",
      confirmBtn: "បញ្ជាក់ការលុប",
      deletingBtn: "កំពុងលុប...",
      cancelBtn: "បោះបង់",
    },
    transferModal: {
      title: "ផ្ទេរបន្ទប់ និងគ្រែស្នាក់នៅ",
      subtitle: "ផ្លាស់ប្ដូរជាន់ បន្ទប់ ឬគ្រែរបស់និស្សិតដោយពិនិត្យចំណុះបន្ទប់ឱ្យបានត្រឹមត្រូវ",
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
      assignHereBtn: "ចាត់ចែងនិស្សិតចូលគ្រែនេះ",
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
      roomStatusShared: "បន្ទប់រួម",
    },
    enums: {
      gender: {
        male: "ប្រុស",
        female: "ស្រី",
        other: "ផ្សេងៗ",
      },
      scholarship: {
        full: "អាហារូបករណ៍ពេញលេញ",
        partial: "អាហារូបករណ៍មួយផ្នែក",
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
      commonRoomNotAllowed: "មិនអាចចាត់ចែងនិស្សិតចូលបន្ទប់រួម/ការិយាល័យបានទេ",
      bedExceedsCapacity: "លេខគ្រែលើសពីចំណុះអតិបរមានៃបន្ទប់នេះ",
      bedAlreadyOccupied: "គ្រែនេះមាននិស្សិតផ្សេងកំពុងស្នាក់នៅរួចហើយ",
      roomCapacityOverflow: "បន្ទប់នេះពេញចំណុះហើយ មិនអាចបន្ថែមនិស្សិតបានទៀតទេ",
      photoTooLarge: "រូបថតត្រូវមានទំហំតូចជាង 2MB",
      photoInvalidType: "សូមជ្រើសរើសឯកសាររូបភាព (JPG, PNG, WEBP)",
      unauthorized: "អ្នកមិនមានសិទ្ធិអនុវត្តសកម្មភាពនេះទេ",
    },
    notifications: {
      createSuccessTitle: "បញ្ចូលបានជោគជ័យ",
      createSuccessMsg: "បានបញ្ចូលនិស្សិត {name} ទៅបន្ទប់ {room} គ្រែ {bed} រួចរាល់។",
      updateSuccessTitle: "កែប្រែបានជោគជ័យ",
      updateSuccessMsg: "បានធ្វើបច្ចុប្បន្នភាពទិន្នន័យរបស់ {name} រួចរាល់។",
      deleteSuccessTitle: "លុបបានជោគជ័យ",
      deleteSuccessMsg: "បានលុបទិន្នន័យរបស់ {name} និងធ្វើឱ្យបន្ទប់ {room} ទំនេរវិញរួចរាល់។",
      transferSuccessTitle: "ផ្ទេរបន្ទប់បានជោគជ័យ",
      transferSuccessMsg: "បានផ្ទេរ {name} ទៅបន្ទប់ {room} (គ្រែ {bed}) រួចរាល់។",
      resetSuccessTitle: "ស្ដារទិន្នន័យជោគជ័យ",
      resetSuccessMsg: "បានស្ដារទិន្នន័យសាកល្បងដើមឡើងវិញ។",
      selfRegSuccessTitle: "បានផ្ញើព័ត៌មានចុះឈ្មោះជោគជ័យ",
      selfRegSuccessMsg: "ព័ត៌មានរបស់ {name} ត្រូវបានកត់ត្រាសម្រាប់បន្ទប់ {room} (គ្រែ {bed}) កំពុងរង់ចាំ Admin អនុម័ត។",
      approveSuccessTitle: "អនុម័តបានជោគជ័យ",
      approveSuccessMsg: "បានអនុម័តឱ្យ {name} ចូលស្នាក់នៅក្នុងបន្ទប់ {room} រួចរាល់។",
      rejectSuccessTitle: "បានបដិសេធសំណើ",
      rejectSuccessMsg: "បានលុបសំណើរបស់ {name} និងធ្វើឱ្យគ្រែទំនេរវិញរួចរាល់។",
      errorTitle: "មានបញ្ហាកើតឡើង",
    },
    studentPortal: {
      badge: "ច្រកចុះឈ្មោះនិស្សិតអាហារូបករណ៍កម្ពុជា",
      title: "បំពេញព័ត៌មាននិស្សិតដោយខ្លួនឯង",
      subtitle:
        "និស្សិតអាហារូបករណ៍កម្ពុជាអាចបំពេញព័ត៌មានផ្ទាល់ខ្លួន ការសិក្សា និងស្នើសុំជាន់ បន្ទប់ និងគ្រែទំនេរដោយខ្លួនឯង (ស្នាក់នៅឥតគិតថ្លៃ ១០០%)។ សំណើនឹងត្រូវផ្ញើទៅកាន់ Admin ដើម្បីត្រួតពិនិត្យ និងអនុម័ត។",
      privacyBanner:
        "ឯកជនភាព៖ ទំព័រនិស្សិតអន្តេវាសិកដ្ឋានមិនបង្ហាញទិន្នន័យឯកជនរបស់និស្សិតដទៃទេ។ ការគ្រប់គ្រងទិន្នន័យពេញលេញស្ថិតនៅលើទំព័រ Admin ដាច់ដោយឡែក។",
      openFormBtn: "បំពេញព័ត៌មានចុះឈ្មោះ",
      closeFormBtn: "បង្រួមទម្រង់",
      submitSelfRegBtn: "បញ្ជូនព័ត៌មានចុះឈ្មោះ",
      pendingApprovalTag: "រង់ចាំការអនុម័តពី Admin",
      pendingApprovalNote:
        "ស្ថានភាពត្រូវបានកំណត់ជា «រង់ចាំចូលស្នាក់នៅ» ដោយស្វ័យប្រវត្តិ រហូតដល់ Admin ត្រួតពិនិត្យរួចរាល់។",
      receiptTitle: "បានបញ្ជូនព័ត៌មាននិស្សិតដោយជោគជ័យ!",
      receiptSubtitle:
        "សំណើចាត់ចែងគ្រែរបស់អ្នកត្រូវបានកត់ត្រា។ សូមរក្សាលេខសម្គាល់និស្សិតខាងក្រោមសម្រាប់ផ្ទៀងផ្ទាត់ជាមួយអ្នកគ្រប់គ្រង (Admin) ឬប្រធាននិស្សិត។",
      registerAnotherBtn: "បំពេញព័ត៌មាននិស្សិតម្នាក់ទៀត",
      adminShortcutLabel: "សម្រាប់អ្នកគ្រប់គ្រងអន្តេវាសិកដ្ឋាន",
      openAdminPageBtn: "ចូលទៅទំព័រ Admin ដាច់ដោយឡែក",
      floorSummaryTitle: "ស្ថានភាពបន្ទប់ 3-Bed Suite ដែលនៅទំនេរ",
      freeBedsMetric: "គ្រែនៅទំនេរសរុប",
      freeRoomsMetric: "បន្ទប់នៅមានគ្រែទំនេរ",
      bedsFreeCount: "{count} គ្រែទំនេរ",
      roomsFreeCount: "{count} បន្ទប់ទំនេរ",
      registerBedBtn: "ស្នើសុំបន្ទប់នេះ",
      tabRegister: "ចុះឈ្មោះនិស្សិត",
      tabRequests: "សំណើអន្តេវាសិកដ្ឋាន និងតាមដាន",
      tabPush: "ការជូនដំណឹង Web Push",
    },
    adminPage: {
      portalTitle: "មជ្ឈមណ្ឌលគ្រប់គ្រង (Admin Portal)",
      portalSubtitle: "ទំព័រដាច់ដោយឡែកពីនិស្សិត សម្រាប់គ្រប់គ្រងទិន្នន័យនិស្សិតអាហារូបករណ៍ និងចាត់ចែងបន្ទប់ស្នាក់នៅ",
      backToUserSite: "ត្រឡប់ទៅគេហទំព័រអន្តេវាសិកដ្ឋាន",
      signOutBtn: "ចាកចេញ",
      loginTitle: "ចូលប្រើប្រាស់ទំព័រ Admin",
      loginSubtitle:
        "ទំព័រនេះត្រូវបានបំបែកដាច់ពីទំព័រនិស្សិត ដើម្បីការពារព័ត៌មានផ្ទាល់ខ្លួនរបស់និស្សិត និងអនុញ្ញាតឱ្យគ្រប់គ្រងទិន្នន័យបានតែអ្នកមានសិទ្ធិប៉ុណ្ណោះ។",
      loginHint: "សូមចូលប្រើដោយប្រើគណនីអ្នកគ្រប់គ្រង (Admin) ឬបុគ្គលិក (Staff) ដែលមានសិទ្ធិអនុញ្ញាត។",
      usernameLabel: "អ៊ីមែល Admin (Gmail)",
      passcodeLabel: "ពាក្យសម្ងាត់ (Password)",
      signInBtn: "ចូលប្រើទំព័រ Admin",
      invalidCredentials: "អ៊ីមែល (Gmail) ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។",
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
      exportCsvBtn: "ទាញយកឯកសារ CSV",
      exportCsvDesc: "នាំចេញបញ្ជីនិស្សិតបច្ចុប្បន្នជាឯកសារ CSV សម្រាប់ Excel/PostgreSQL",
      backendNoteTitle: "ស្ថានភាព Backend & Database",
      backendNoteBody:
        "បច្ចុប្បន្នប្រព័ន្ធរក្សាទុកទិន្នន័យក្នុង Browser LocalStorage (ទិន្នន័យសាកល្បង) នៅពេលមិនទាន់តភ្ជាប់ Neon Functions API។",
      backendNoteBodyNeon:
        "ប្រព័ន្ធបានតភ្ជាប់ដោយផ្ទាល់ទៅកាន់ Neon Lakebase Postgres តាមរយៈ Neon Functions API។ ទិន្នន័យនិស្សិត ការកក់បន្ទប់/គ្រែ និងការផ្ទៀងផ្ទាត់ Admin ត្រូវបានរក្សាទុកក្នុង PostgreSQL ពិតប្រាកដ។",
      backendModeNeon: "Neon Lakebase Postgres (Live)",
      backendModeLocal: "Browser LocalStorage (Offline/Local)",
    },
    site: {
      brandTitle: "NUOL DORMITORY HUB",
      brandSubtitle: "មណ្ឌលដុងដុក • មគ្គុទ្ទេសក៍ 3D",
      allSectionsCount: "គ្រប់ផ្នែក ({count})",
      scrollSyncBtn: "ភ្ជាប់ Scroll 3D",
      resumeScrollSyncTitle: "ត្រឡប់ទៅចលនា 3D តាម Scroll",
      hidePanelsTitle: "លាក់ផ្ទាំងអក្សរ ដើម្បីមើលរូបភាព 3D ពេញ",
      showPanelsTitle: "បង្ហាញផ្ទាំងអក្សរ",
      lightMode: "ភ្លឺ",
      darkMode: "ងងឹត",
      navDrawerTitle: "ម៉ឺនុយអន្តេវាសិកដ្ឋាន ({count})",
      languageLabel: "ភាសា",
      resumeScrollSync: "ភ្ជាប់ 3D តាម Scroll ឡើងវិញ",
      hero: {
        badge: "អន្តេវាសិកដ្ឋាននិស្សិតអាហារូបករណ៍កម្ពុជា (NUOL)",
        titlePrimary: "អន្តេវាសិកដ្ឋាន",
        titleAccent: "និស្សិតអាហារូបករណ៍កម្ពុជា",
        subtitle: "សាកលវិទ្យាល័យជាតិឡាវ — មណ្ឌលដុងដុក (ស្នាក់នៅឥតគិតថ្លៃ ១០០%)",
        desc1: "អគារស្នាក់នៅ ៣ ជាន់សម្រាប់តែនិស្សិតអាហារូបករណ៍កម្ពុជា ដែលមានសិទ្ធិស្នាក់នៅដោយឥតគិតថ្លៃនៅមណ្ឌលដុងដុក។",
        desc2: "រំកិលចុះក្រោមដើម្បីពិនិត្យបន្ទប់ 3D ចាត់ចែងបន្ទប់ ស្នើសុំជំនួយ និងតាមដានសេចក្ដីជូនដំណឹង។",
        cta3d: "មើលអគារ 3D",
        ctaFloors: "ជាន់ទី ១–៣",
        ctaRooms: "បន្ទប់ស្នាក់នៅ",
        scrollHint: "រំកិលចុះក្រោមដើម្បីស្វែងយល់",
      },
      about: {
        badge: "អំពីអគារស្នាក់នៅ",
        locationTag: "បន្ទប់ 201 • ជាន់ទី ២",
        title: "អន្តេវាសិកដ្ឋាននិស្សិតអាហារូបករណ៍កម្ពុជា",
        p1: "សូមស្វាគមន៍មកកាន់អន្តេវាសិកដ្ឋាននិស្សិតអាហារូបករណ៍កម្ពុជានៅមណ្ឌលដុងដុក (NUOL) ដែលផ្តល់ការស្នាក់នៅឥតគិតថ្លៃ ១០០%។",
        p2: "គេហទំព័រនេះជួយនិស្សិតអាហារូបករណ៍ និងប្រធាននិស្សិតក្នុងការចុះឈ្មោះ ចាត់ចែងបន្ទប់/គ្រែ ស្នើសុំជំនួយ និងទទួលការជូនដំណឹង។",
        tags: ["ស្នាក់នៅឥតគិតថ្លៃ ១០០%", "ប្រធាននិស្សិត & ជំនួយនិស្សិត", "អ៊ីនធឺណិត Fiber គ្រប់ជាន់"],
      },
      dormitory3d: {
        badge: "អន្តេវាសិកដ្ឋាន 3D",
        framePrefix: "រូបភាព",
        title: "ជ្រើសរើសមុំកាមេរ៉ា 3D",
        customFrameDesc: "កំពុងមើលរូបភាពទី {frame} ក្នុងចំណោម {total}",
        scrubFrame: "រំកិលមើលរូបភាព",
        syncedWithScroll: "ភ្ជាប់តាម Scroll",
        sampleRoomTitle: "បន្ទប់ 205 (គំរូ 3D)",
      },
      floors: {
        badge: "ស្វែងយល់ជាន់ទី ១, ២ និង ៣",
        floorPrefix: "ជាន់ទី",
        allFilter: "ទាំងអស់",
        availableFilter: "នៅមានគ្រែ",
        occupiedFilter: "ពេញ",
        roomDetailsLink: "ព័ត៌មានបន្ទប់ ↓",
      },
      rooms: {
        badge: "ព័ត៌មានបន្ទប់",
        roomsWithOpenBedsCount: "បន្ទប់មានគ្រែទំនេរ {count}",
        freeBadge: "ឥតគិតថ្លៃ ១០០% • និស្សិតអាហារូបករណ៍កម្ពុជា",
        specHeader: "ព័ត៌មានលម្អិតនៃការចាត់ចែងបន្ទប់",
        viewIn3d: "មើលក្នុង 3D",
        interiorPhotos: "រូបភាពខាងក្នុង ↓",
        inquireBook: "ស្នើសុំចាត់ចែងបន្ទប់",
        supportTitle: "ការស្នាក់នៅឥតគិតថ្លៃ និងជំនួយនិស្សិត",
        costLabel: "ថ្លៃស្នាក់នៅ",
        costValue: "ឥតគិតថ្លៃ ១០០% (មិនគិតថ្លៃជួល ឬប្រាក់កក់)",
        eligibilityLabel: "សម្រាប់",
        eligibilityValue: "និស្សិតអាហារូបករណ៍កម្ពុជាដែលមានសិទ្ធិស្នាក់នៅ",
        supportLabel: "ការគាំទ្រ",
        supportValue: "ប្រធាននិស្សិត និងផ្នែកជំនួយនិស្សិត (បន្ទប់ 101)",
        bedStatusTitle: "ស្ថានភាពគ្រែ និងលេខបន្ទប់",
        roomsWithOpenBedsLabel: "បន្ទប់មានគ្រែទំនេរ",
        occupiedFullLabel: "បន្ទប់ពេញ",
        noneLabel: "គ្មាន",
        sizeLabel: "ទំហំ",
        capacityLabel: "ចំណុះ",
        furnishingsTitle: "សម្ភារៈក្នុងបន្ទប់",
      },
      gallery: {
        badge: "រូបភាពខាងក្នុងបន្ទប់",
        title: "ទិដ្ឋភាពខាងក្នុងបន្ទប់ — រូបភាពលម្អិត",
        photoLabel: "រូបភាព",
        zoomPhoto: "ពង្រីករូបភាព",
        dimensionsLabel: "ទំហំ",
        viewCutaway: "មើលបន្ទប់ 3D ពេញ",
        askBook: "សាកសួរ / ស្នើសុំបន្ទប់",
      },
      facilities: {
        badge: "សេវាកម្ម និងសម្ភារៈ",
        title: "សេវាកម្ម និងសម្ភារៈអន្តេវាសិកដ្ឋាន",
      },
      announcements: {
        badge: "សេចក្ដីជូនដំណឹង",
        noticeSingular: "១ សេចក្ដីជូនដំណឹង",
        noticePlural: "{count} សេចក្ដីជូនដំណឹង",
        allTab: "ទាំងអស់",
        importantTab: "សំខាន់",
        utilitiesTab: "ទឹក-ភ្លើង & Wi-Fi",
        communityTab: "សហគមន៍",
        readDetails: "អានលម្អិត →",
        closeBtn: "បិទ",
      },
      contact: {
        badge: "ជំនួយនិស្សិត",
        campusTag: "មណ្ឌលដុងដុក (NUOL)",
        title: "ទាក់ទងប្រធាននិស្សិត និងផ្នែកជំនួយនិស្សិត",
        namePlaceholder: "ឈ្មោះរបស់អ្នក (ឧ. ដារ៉ា)",
        contactPlaceholder: "លេខទូរស័ព្ទ, @telegram ឬអ៊ីមែល",
        messagePlaceholder: "សរសេរសំណួរអំពីបន្ទប់ ជាន់ ឬការស្នាក់នៅ...",
        validationError: "សូមបញ្ចូលឈ្មោះ ព័ត៌មានទំនាក់ទំនង និងសាររបស់អ្នកមុនពេលផ្ញើ។",
        submitSuccess:
          "សូមអរគុណ {name}! សារសាកសួរអំពី «{topic}» ត្រូវបានកត់ត្រា។ សម្រាប់ការទាក់ទងបន្ទាន់ សូមហៅ +856 20 5550 2026 ឬទៅបន្ទប់ 101។",
        sendBtn: "ផ្ញើសារ",
        footerBrand: "NUOL DORMITORY HUB — មណ្ឌលដុងដុក",
        backToTop: "ត្រឡប់ទៅខាងលើ ↑",
      },
    },
  },

  en: {
    langName: "English",
    shortCode: "EN",
    nav: {
      studentManagement: "Student Management",
      studentPortal: "Scholarship Student Registration",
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
      badge: "Cambodian Scholarship Dormitory • Dong Dok",
      title: "Student Management Dashboard",
      subtitle:
        "Manage resident records, assign Floors 1–3 rooms and beds, and synchronize live occupancy with the 3D building.",
      apiStatusLocal:
        "Local Browser Persistence • Offline Demo Mode",
      demoDataBadge: "DEMO DATA",
      addStudentBtn: "Add Student",
      resetDemoBtn: "Reset Demo Data",
      clearDemoConfirmTitle: "Reset Demo Data?",
      resetDemoConfirmText:
        "This will restore the initial demo student records.",
      confirmReset: "Confirm Reset",
      cancel: "Cancel",
      viewSectionTitle: "Student Directory",
      roleLabel: "Role Access",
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
        leader: {
          label: "Student Leader",
          desc: "Reviews floor requests and sends targeted push per RBAC",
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
      nationalityPlaceholder: "Cambodian",
      phoneNumber: "Phone Number",
      phonePlaceholder: "+856 20 5550 1234",
      email: "Email",
      emailPlaceholder: "student@nuol.edu.la",
      profilePhoto: "Profile Photo",
      uploadPhoto: "Upload Photo",
      removePhoto: "Remove",
      photoHint: "JPG, PNG, WEBP up to 2MB",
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
      unauthorized: "You do not have permission to perform this action",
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
      badge: "Cambodian Scholarship Student Portal",
      title: "Scholarship Student Registration",
      subtitle:
        "Eligible Cambodian scholarship students can submit their personal, academic, and room assignment details directly (100% free accommodation). Submissions enter Pending Approval for Admin verification.",
      privacyBanner:
        "Privacy Notice: The resident portal never exposes other students' personal data. Full records and management tools live exclusively on the separate Admin Portal.",
      openFormBtn: "Fill Student Registration Form",
      closeFormBtn: "Collapse Form",
      submitSelfRegBtn: "Submit My Registration",
      pendingApprovalTag: "Pending Admin Approval",
      pendingApprovalNote:
        "Self-submitted records automatically start as Pending Check-in until reviewed and approved by a Dormitory Admin.",
      receiptTitle: "Registration Submitted Successfully!",
      receiptSubtitle:
        "Your room assignment request has been recorded. Keep your Student ID below for verification with Dormitory Admins or Student Leaders.",
      registerAnotherBtn: "Register Another Student",
      adminShortcutLabel: "Dormitory Administrators & Leaders",
      openAdminPageBtn: "Open Admin Portal",
      floorSummaryTitle: "Live 3-Bed Suite Availability",
      freeBedsMetric: "Free Beds Available",
      freeRoomsMetric: "Rooms With Open Beds",
      bedsFreeCount: "{count} Free Beds",
      roomsFreeCount: "{count} Free Rooms",
      registerBedBtn: "Request This Room",
      tabRegister: "Student Registration",
      tabRequests: "Dormitory Requests & Tracking",
      tabPush: "Web Push Alerts",
    },
    adminPage: {
      portalTitle: "Dormitory Admin Portal",
      portalSubtitle: "Dedicated administrator workspace separated from the resident portal for scholarship student records & room assignment",
      backToUserSite: "Back to Dormitory Portal",
      signOutBtn: "Sign Out",
      loginTitle: "Administrator Sign In",
      loginSubtitle:
        "Separated from the resident portal to protect student personal information and restrict management operations to authorized dormitory administrators.",
      loginHint: "Sign in with your authorized administrator or staff credentials.",
      usernameLabel: "Admin Gmail / Email",
      passcodeLabel: "Password",
      signInBtn: "Sign In to Admin Portal",
      invalidCredentials: "Invalid administrator Gmail or password.",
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
        "Currently persisted in browser LocalStorage (demo seed records) when Neon Functions API is not connected.",
      backendNoteBodyNeon:
        "Connected live to Neon Lakebase Postgres via Neon Functions. All student records, room/bed occupancy, and admin sessions persist directly in PostgreSQL.",
      backendModeNeon: "Neon Lakebase Postgres (Live)",
      backendModeLocal: "Browser LocalStorage (Local)",
    },
    site: {
      brandTitle: "NUOL DORMITORY HUB",
      brandSubtitle: "DONG DOK CAMPUS • 3D GUIDE",
      allSectionsCount: "All {count} Sections",
      scrollSyncBtn: "Scroll Sync",
      resumeScrollSyncTitle: "Resume scroll synchronization",
      hidePanelsTitle: "Hide text panels to view full 3D scene",
      showPanelsTitle: "Show text panels",
      lightMode: "Light",
      darkMode: "Dark",
      navDrawerTitle: "NUOL Dormitory Navigation ({count})",
      languageLabel: "Language",
      resumeScrollSync: "Resume 3D Scroll Sync",
      hero: {
        badge: "CAMBODIAN SCHOLARSHIP DORMITORY — NUOL",
        titlePrimary: "Cambodian Scholarship",
        titleAccent: "Dormitory Hub",
        subtitle: "National University of Laos — Dong Dok Campus (100% Free Accommodation)",
        desc1: "Exclusively for eligible Cambodian scholarship students — 100% free 3-story residence with interactive 3D room guide at Dong Dok Campus.",
        desc2: "Scroll smoothly to explore room assignments, dormitory requests, and student support.",
        cta3d: "3D Dormitory",
        ctaFloors: "Floors 1–3",
        ctaRooms: "Rooms",
        scrollHint: "Scroll down to explore",
      },
      about: {
        badge: "About the Dormitory",
        locationTag: "Room 201 • Floor 2",
        title: "Cambodian Scholarship Students Residence",
        p1: "Welcome to the dedicated dormitory for eligible Cambodian scholarship students at the National University of Laos (Dong Dok Campus), provided 100% free of charge.",
        p2: "Use this portal for scholarship student registration, room assignment overview, dormitory requests, and support from Student Leaders.",
        tags: ["100% Free Accommodation", "Student Leaders & Support", "Fiber Wi-Fi on All Floors"],
      },
      dormitory3d: {
        badge: "3D Dormitory",
        framePrefix: "Frame",
        title: "Select 3D Camera View",
        customFrameDesc: "Inspecting custom frame {frame} of {total}",
        scrubFrame: "Scrub Frame",
        syncedWithScroll: "Synced with Scroll",
        sampleRoomTitle: "Room 205 (3D Model)",
      },
      floors: {
        badge: "Explore Floors 1, 2 & 3",
        floorPrefix: "Floor",
        allFilter: "All",
        availableFilter: "Available",
        occupiedFilter: "Occupied",
        roomDetailsLink: "Room Details ↓",
      },
      rooms: {
        badge: "Room Info",
        roomsWithOpenBedsCount: "{count} Rooms With Open Beds",
        freeBadge: "100% Free • Cambodian Scholarship Students",
        specHeader: "Room Assignment Specifications",
        viewIn3d: "View in 3D",
        interiorPhotos: "Interior Photos ↓",
        inquireBook: "Request Room Assignment",
        supportTitle: "Free Accommodation & Student Support",
        costLabel: "Accommodation Cost",
        costValue: "100% Free (No rent, room fees, or deposits)",
        eligibilityLabel: "Residents",
        eligibilityValue: "Exclusively for eligible Cambodian scholarship students",
        supportLabel: "Support",
        supportValue: "Student Leaders & Dormitory Support (Room 101)",
        bedStatusTitle: "Bed Status & Room Numbers",
        roomsWithOpenBedsLabel: "Rooms With Open Beds",
        occupiedFullLabel: "Occupied / Full",
        noneLabel: "None",
        sizeLabel: "Size",
        capacityLabel: "Capacity",
        furnishingsTitle: "In-Room Furnishings",
      },
      gallery: {
        badge: "Room Interior Gallery",
        title: "Inside the Dormitory Room — Detailed Photo Tour",
        photoLabel: "Photo",
        zoomPhoto: "Zoom Photo",
        dimensionsLabel: "Dimensions",
        viewCutaway: "View Full 3D Cutaway",
        askBook: "Ask / Request Room",
      },
      facilities: {
        badge: "Facilities & Services",
        title: "Dormitory Amenities",
      },
      announcements: {
        badge: "Announcements",
        noticeSingular: "1 notice",
        noticePlural: "{count} notices",
        allTab: "All",
        importantTab: "Important",
        utilitiesTab: "Utilities",
        communityTab: "Community",
        readDetails: "Read details →",
        closeBtn: "Close",
      },
      contact: {
        badge: "Student Support",
        campusTag: "NUOL Dong Dok",
        title: "Contact Student Leaders & Dormitory Support",
        namePlaceholder: "Your name (e.g. Dara)",
        contactPlaceholder: "Phone, @telegram, or email",
        messagePlaceholder: "Write your question about rooms, floors, or campus life...",
        validationError: "Please enter your name, phone, Telegram, or email, and a message before sending.",
        submitSuccess:
          "Thank you, {name}! Your preview inquiry about \"{topic}\" was received. For urgent room requests, please call +856 20 5550 2026 or visit Room 101.",
        sendBtn: "Send Message",
        footerBrand: "NUOL DORMITORY HUB — DONG DOK CAMPUS",
        backToTop: "Back to Top ↑",
      },
    },
  },

  lo: {
    langName: "ລາວ",
    shortCode: "LO",
    nav: {
      studentManagement: "ຈັດການຂໍ້ມູນນັກສຶກສາ",
      studentPortal: "ລົງທະບຽນນັກສຶກສາທຶນ",
      adminPage: "ໜ້າ Admin",
      home: "ໜ້າຫຼັກ",
      about: "ກ່ຽວກັບ",
      dormitory3d: "ຫໍພັກ 3D",
      floors: "ຊັ້ນ 1–3",
      rooms: "ຂໍ້ມູນຫ້ອງ",
      roomGallery: "ຮູບພາບຫ້ອງ",
      facilities: "ສິ່ງອຳນວຍຄວາມສະດວກ",
      announcements: "ແຈ້ງການ",
      contact: "ຕິດຕໍ່",
      allSections: "ທຸກພາກສ່ວນ",
    },
    dashboard: {
      badge: "ຫໍພັກນັກສຶກສາທຶນກຳປູເຈຍ • ດົງໂດກ",
      title: "ຈັດການຂໍ້ມູນນັກສຶກສາ",
      subtitle:
        "ຄຸ້ມຄອງຂໍ້ມູນນັກສຶກສາ ຈັດສັນຫ້ອງ ແລະ ຕຽງນອນຊັ້ນ 1–3 ເຊື່ອມຕໍ່ໂດຍກົງກັບອາຄານ 3D",
      apiStatusLocal:
        "ບັນທຶກໃນບຣາວເຊີ (Local) • ໂໝດຂໍ້ມູນຕົວຢ່າງ",
      demoDataBadge: "DEMO DATA",
      addStudentBtn: "ເພີ່ມຂໍ້ມູນນັກສຶກສາ",
      resetDemoBtn: "ກູ້ຄືນຂໍ້ມູນຕົວຢ່າງ",
      clearDemoConfirmTitle: "ກູ້ຄືນຂໍ້ມູນຕົວຢ່າງ?",
      resetDemoConfirmText:
        "ການດຳເນີນການນີ້ຈະກູ້ຄືນລາຍຊື່ນັກສຶກສາຕົວຢ່າງເບື້ອງຕົ້ນ.",
      confirmReset: "ຢືນຢັນ",
      cancel: "ຍົກເລີກ",
      viewSectionTitle: "ຕາຕະລາງຂໍ້ມູນນັກສຶກສາ",
      roleLabel: "ສິດການນຳໃຊ້",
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
        leader: {
          label: "ຫົວໜ້ານັກສຶກສາ (Student Leader)",
          desc: "ກວດສອບຄຳຮ້ອງ ແລະ ສົ່ງການແຈ້ງເຕືອນຕາມສິດ RBAC",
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
      contact: "ຂໍ້ມູນຕິດຕໍ່",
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
      emptyTitle: "ບໍ່ພົບຂໍ້ມູນນັກສຶກສາທີ່ກົງກັນ",
      emptySubtitle: "ລອງປ່ຽນຄຳຄົ້ນຫາ, ລ້າງຕົວກອງ ຫຼື ເພີ່ມນັກສຶກສາໃໝ່.",
      addFirstBtn: "ເພີ່ມນັກສຶກສາໃໝ່",
      pageOf: "ໜ້າ {page} ຈາກ {totalPages}",
      rowsPerPage: "ຈຳນວນແຖວຕໍ່ໜ້າ",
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
      nationalityPlaceholder: "ກຳປູເຈຍ (Cambodian)",
      phoneNumber: "ເບີໂທລະສັບ",
      phonePlaceholder: "+856 20 5550 1234",
      email: "ອີເມວ",
      emailPlaceholder: "student@nuol.edu.la",
      profilePhoto: "ຮູບພາບນັກສຶກສາ",
      uploadPhoto: "ອັບໂຫຼດຮູບ",
      removePhoto: "ລຶບຮູບ",
      photoHint: "JPG, PNG, WEBP ບໍ່ເກີນ 2MB",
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
      roomFullWarning: "ຫ້ອງນີ້ເຕັມແລ້ວ! ກະລຸນາເລືອກຫ້ອງອື່ນ ຫຼື ປ່ຽນສະຖານະ.",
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
      assignHereBtn: "ຈັດສັນນັກສຶກສາເຂົ້າຕຽງນີ້",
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
      roomStatusShared: "ຫ້ອງສ່ວນລວມ",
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
      invalidRoomForFloor: "ເລກຫ້ອງບໍ່ກົງກັບຊັ້ນທີ່ເລືອກ",
      commonRoomNotAllowed: "ບໍ່ສາມາດຈັດສັນນັກສຶກສາເຂົ້າຫ້ອງສ່ວນລວມໄດ້",
      bedExceedsCapacity: "ເລກຕຽງເກີນຄວາມຈຸຂອງຫ້ອງນີ້",
      bedAlreadyOccupied: "ຕຽງນີ້ມີນັກສຶກສາພັກຢູ່ແລ້ວ",
      roomCapacityOverflow: "ຫ້ອງນີ້ເຕັມຄວາມຈຸແລ້ວ",
      photoTooLarge: "ຮູບພາບຕ້ອງນ້ອຍກວ່າ 2MB",
      photoInvalidType: "ກະລຸນາເລືອກໄຟລ໌ຮູບພາບ (JPG, PNG, WEBP)",
      unauthorized: "ທ່ານບໍ່ມີສິດດຳເນີນການນີ້",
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
      badge: "ຊ່ອງທາງລົງທະບຽນນັກສຶກສາທຶນກຳປູເຈຍ",
      title: "ປ້ອນຂໍ້ມູນນັກສຶກສາດ້ວຍຕົນເອງ",
      subtitle:
        "ນັກສຶກສາທຶນກຳປູເຈຍທີ່ມີສິດສາມາດປ້ອນຂໍ້ມູນສ່ວນຕົວ, ການສຶກສາ ແລະ ຂໍຈັດສັນຊັ້ນ, ຫ້ອງ ແລະ ຕຽງວ່າງດ້ວຍຕົນເອງ (ພັກເຊົາຟຣີ 100%). ຄຳຮ້ອງຈະຖືກສົ່ງໄປຫາ Admin ເພື່ອກວດສອບ ແລະ ອະນຸມັດ.",
      privacyBanner:
        "ຄວາມປອດໄພຂໍ້ມູນ: ໜ້າຫໍພັກນັກສຶກສາຈະບໍ່ສະແດງຂໍ້ມູນສ່ວນຕົວຂອງນັກສຶກສາຄົນອື່ນ. ການຈັດການຂໍ້ມູນທັງໝົດຢູ່ໃນໜ້າ Admin ແຍກຕ່າງຫາກ.",
      openFormBtn: "ປ້ອນຂໍ້ມູນລົງທະບຽນ",
      closeFormBtn: "ຫຍໍ້ແບບຟອມ",
      submitSelfRegBtn: "ສົ່ງຂໍ້ມູນລົງທະບຽນ",
      pendingApprovalTag: "ລໍຖ້າ Admin ອະນຸມັດ",
      pendingApprovalNote:
        "ຂໍ້ມູນທີ່ສົ່ງດ້ວຍຕົນເອງຈະຖືກຕັ້ງເປັນ «ລໍຖ້າເຂົ້າພັກ» ໂດຍອັດຕະໂນມັດ ຈົນກວ່າ Admin ຈະອະນຸມັດ.",
      receiptTitle: "ສົ່ງຂໍ້ມູນລົງທະບຽນສຳເລັດ!",
      receiptSubtitle:
        "ຄຳຮ້ອງຈັດສັນຕຽງຂອງທ່ານຖືກບັນທຶກແລ້ວ. ກະລຸນາເກັບລະຫັດນັກສຶກສາຂ້າງລຸ່ມໄວ້ຢັ້ງຢືນກັບ Admin ຫຼື ຫົວໜ້ານັກສຶກສາ.",
      registerAnotherBtn: "ລົງທະບຽນນັກສຶກສາຄົນອື່ນ",
      adminShortcutLabel: "ສຳລັບຜູ້ດູແລຫໍພັກ",
      openAdminPageBtn: "ເຂົ້າໄປໜ້າ Admin ແຍກຕ່າງຫາກ",
      floorSummaryTitle: "ສະຖານະຫ້ອງ 3-Bed Suite ທີ່ຍັງວ່າງ",
      freeBedsMetric: "ຕຽງວ່າງທັງໝົດ",
      freeRoomsMetric: "ຫ້ອງທີ່ຍັງມີຕຽງວ່າງ",
      bedsFreeCount: "{count} ຕຽງວ່າງ",
      roomsFreeCount: "{count} ຫ້ອງວ່າງ",
      registerBedBtn: "ຂໍຈັດສັນຫ້ອງນີ້",
      tabRegister: "ລົງທະບຽນນັກສຶກສາ",
      tabRequests: "ຄຳຮ້ອງຫໍພັກ & ຕິດຕາມ",
      tabPush: "ແຈ້ງເຕືອນ Web Push",
    },
    adminPage: {
      portalTitle: "ສູນຈັດການຂໍ້ມູນ (Admin Portal)",
      portalSubtitle: "ໜ້າແຍກຕ່າງຫາກຈາກນັກສຶກສາ ສຳລັບຈັດການຂໍ້ມູນນັກສຶກສາທຶນ ແລະ ຈັດສັນຫ້ອງພັກ",
      backToUserSite: "ກັບໄປໜ້າຫຼັກຫໍພັກ",
      signOutBtn: "ອອກຈາກລະບົບ",
      loginTitle: "ເຂົ້າສູ່ລະບົບໜ້າ Admin",
      loginSubtitle:
        "ໜ້ານີ້ແຍກອອກຈາກໜ້ານັກສຶກສາ ເພື່ອປົກປ້ອງຂໍ້ມູນສ່ວນຕົວນັກສຶກສາ ແລະ ຈຳກັດສິດການແກ້ໄຂໃຫ້ສະເພາະຜູ້ດູແລ.",
      loginHint: "ກະລຸນາເຂົ້າສູ່ລະບົບດ້ວຍບັນຊີຜູ້ດູແລລະບົບ (Admin) ຫຼື ພະນັກງານ (Staff) ທີ່ໄດ້ຮັບອະນຸຍາດ.",
      usernameLabel: "ອີເມວ Admin (Gmail)",
      passcodeLabel: "ລະຫັດຜ່ານ (Password)",
      signInBtn: "ເຂົ້າໜ້າ Admin",
      invalidCredentials: "ອີເມວ (Gmail) ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ.",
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
        "ປັດຈຸບັນບັນທຶກໃນ Browser LocalStorage (ຂໍ້ມູນຕົວຢ່າງ) ເມື່ອຍັງບໍ່ໄດ້ເຊື່ອມຕໍ່ Neon Functions API.",
      backendNoteBodyNeon:
        "ເຊື່ອມຕໍ່ໂດຍກົງກັບ Neon Lakebase Postgres ຜ່ານ Neon Functions API. ຂໍ້ມູນນັກສຶກສາ ແລະ ສະຖານະຫ້ອງ/ຕຽງຖືກບັນທຶກໃນ PostgreSQL ຈິງ.",
      backendModeNeon: "Neon Lakebase Postgres (Live)",
      backendModeLocal: "Browser LocalStorage (Local)",
    },
    site: {
      brandTitle: "NUOL DORMITORY HUB",
      brandSubtitle: "ວິທະຍາເຂດດົງໂດກ • ຄູ່ມື 3D",
      allSectionsCount: "ທຸກພາກສ່ວນ ({count})",
      scrollSyncBtn: "ເຊື່ອມ Scroll 3D",
      resumeScrollSyncTitle: "ກັບໄປການໝຸນຕາມ Scroll",
      hidePanelsTitle: "ເຊື່ອງແຜງຂໍ້ຄວາມເພື່ອເບິ່ງພາບ 3D ເຕັມ",
      showPanelsTitle: "ສະແດງແຜງຂໍ້ຄວາມ",
      lightMode: "ແຈ້ງ",
      darkMode: "ມືດ",
      navDrawerTitle: "ເມນູຫໍພັກ ມຊ ({count})",
      languageLabel: "ພາສາ",
      resumeScrollSync: "ເປີດການເຊື່ອມ 3D ຕາມ Scroll",
      hero: {
        badge: "ຫໍພັກນັກສຶກສາທຶນກຳປູເຈຍ (ມຊ)",
        titlePrimary: "ຫໍພັກນັກສຶກສາທຶນ",
        titleAccent: "ກຳປູເຈຍ (ມຊ)",
        subtitle: "ມະຫາວິທະຍາໄລແຫ່ງຊາດ — ວິທະຍາເຂດດົງໂດກ (ພັກເຊົາຟຣີ 100%)",
        desc1: "ອາຄານຫໍພັກ 3 ຊັ້ນສະເພາະນັກສຶກສາທຶນກຳປູເຈຍທີ່ມີສິດພັກເຊົາຟຣີ 100% ທີ່ວິທະຍາເຂດດົງໂດກ.",
        desc2: "ເລື່ອນລົງເພື່ອກວດສອບການຈັດສັນຫ້ອງ 3D, ສົ່ງຄຳຮ້ອງຫໍພັກ ແລະ ຕິດຕໍ່ໜ່ວຍງານຊ່ວຍເຫຼືອນັກສຶກສາ.",
        cta3d: "ຫໍພັກ 3D",
        ctaFloors: "ຊັ້ນ 1–3",
        ctaRooms: "ຂໍ້ມູນຫ້ອງ",
        scrollHint: "ເລື່ອນລົງເພື່ອສຳຫຼວດ",
      },
      about: {
        badge: "ກ່ຽວກັບຫໍພັກ",
        locationTag: "ຫ້ອງ 201 • ຊັ້ນ 2",
        title: "ຫໍພັກນັກສຶກສາທຶນກຳປູເຈຍ",
        p1: "ຍິນດີຕ້ອນຮັບສູ່ຫໍພັກສະເພາະນັກສຶກສາທຶນກຳປູເຈຍ ທີ່ມະຫາວິທະຍາໄລແຫ່ງຊາດ (ດົງໂດກ) ເຊິ່ງໃຫ້ພັກເຊົາຟຣີ 100%.",
        p2: "ນຳໃຊ້ລະບົບນີ້ສຳລັບການລົງທະບຽນນັກສຶກສາທຶນ, ການຈັດສັນຫ້ອງ/ຕຽງ, ຄຳຮ້ອງຫໍພັກ ແລະ ການຊ່ວຍເຫຼືອຈາກຫົວໜ້ານັກສຶກສາ.",
        tags: ["ພັກເຊົາຟຣີ 100%", "ຫົວໜ້ານັກສຶກສາ & ການຊ່ວຍເຫຼືອ", "Wi-Fi Fiber ທຸກຊັ້ນ"],
      },
      dormitory3d: {
        badge: "ຫໍພັກ 3D",
        framePrefix: "ພາບທີ",
        title: "ເລືອກມຸມກ້ອງ 3D",
        customFrameDesc: "ກຳລັງເບິ່ງພາບທີ {frame} ຈາກ {total}",
        scrubFrame: "ເລື່ອນເບິ່ງພາບ",
        syncedWithScroll: "ເຊື່ອມຕາມ Scroll",
        sampleRoomTitle: "ຫ້ອງ 205 (ຕົວຢ່າງ 3D)",
      },
      floors: {
        badge: "ສຳຫຼວດຊັ້ນ 1, 2 ແລະ 3",
        floorPrefix: "ຊັ້ນ",
        allFilter: "ທັງໝົດ",
        availableFilter: "ຍັງມີຕຽງວ່າງ",
        occupiedFilter: "ເຕັມ",
        roomDetailsLink: "ລາຍລະອຽດຫ້ອງ ↓",
      },
      rooms: {
        badge: "ຂໍ້ມູນຫ້ອງ",
        roomsWithOpenBedsCount: "ຫ້ອງທີ່ມີຕຽງວ່າງ {count} ຫ້ອງ",
        freeBadge: "ຟຣີ 100% • ນັກສຶກສາທຶນກຳປູເຈຍ",
        specHeader: "ລາຍລະອຽດການຈັດສັນຫ້ອງ",
        viewIn3d: "ເບິ່ງໃນ 3D",
        interiorPhotos: "ຮູບພາບພາຍໃນ ↓",
        inquireBook: "ຂໍຈັດສັນຫ້ອງ",
        supportTitle: "ການພັກເຊົາຟຣີ & ການຊ່ວຍເຫຼືອນັກສຶກສາ",
        costLabel: "ຄ່າພັກເຊົາ",
        costValue: "ຟຣີ 100% (ບໍ່ມີຄ່າເຊົ່າ ຫຼື ເງິນມັດຈຳ)",
        eligibilityLabel: "ຜູ້ພັກເຊົາ",
        eligibilityValue: "ສະເພາະນັກສຶກສາທຶນກຳປູເຈຍທີ່ມີສິດ",
        supportLabel: "ການຊ່ວຍເຫຼືອ",
        supportValue: "ຫົວໜ້ານັກສຶກສາ & ໜ່ວຍງານຊ່ວຍເຫຼືອ (ຫ້ອງ 101)",
        bedStatusTitle: "ສະຖານະຕຽງ ແລະ ເລກຫ້ອງ",
        roomsWithOpenBedsLabel: "ຫ້ອງທີ່ມີຕຽງວ່າງ",
        occupiedFullLabel: "ຫ້ອງເຕັມ",
        noneLabel: "ບໍ່ມີ",
        sizeLabel: "ຂະໜາດ",
        capacityLabel: "ຄວາມຈຸ",
        furnishingsTitle: "ເຄື່ອງໃຊ້ພາຍໃນຫ້ອງ",
      },
      gallery: {
        badge: "ຮູບພາບພາຍໃນຫ້ອງ",
        title: "ພາຍໃນຫ້ອງພັກ — ທັດສະນະສຶກສາລະອຽດ",
        photoLabel: "ຮູບທີ",
        zoomPhoto: "ຂະຫຍາຍຮູບ",
        dimensionsLabel: "ຂະໜາດ",
        viewCutaway: "ເບິ່ງຫ້ອງ 3D ເຕັມ",
        askBook: "ສອບຖາມ / ຂໍຈັດສັນຫ້ອງ",
      },
      facilities: {
        badge: "ສິ່ງອຳນວຍຄວາມສະດວກ",
        title: "ບໍລິການ ແລະ ສິ່ງອຳນວຍຄວາມສະດວກ",
      },
      announcements: {
        badge: "ແຈ້ງການ",
        noticeSingular: "1 ແຈ້ງການ",
        noticePlural: "{count} ແຈ້ງການ",
        allTab: "ທັງໝົດ",
        importantTab: "ສຳຄັນ",
        utilitiesTab: "ນ້ຳ-ໄຟ & Wi-Fi",
        communityTab: "ຊຸມຊົນ",
        readDetails: "ອ່ານລາຍລະອຽດ →",
        closeBtn: "ປິດ",
      },
      contact: {
        badge: "ຊ່ວຍເຫຼືອນັກສຶກສາ",
        campusTag: "ມຊ ດົງໂດກ",
        title: "ຕິດຕໍ່ຫົວໜ້ານັກສຶກສາ & ໜ່ວຍງານຊ່ວຍເຫຼືອ",
        namePlaceholder: "ຊື່ຂອງທ່ານ (ຕົວຢ່າງ ດາລາ)",
        contactPlaceholder: "ເບີໂທ, @telegram ຫຼື ອີເມວ",
        messagePlaceholder: "ຂຽນຄຳຖາມກ່ຽວກັບຫ້ອງ, ຊັ້ນ ຫຼື ການພັກເຊົາ...",
        validationError: "ກະລຸນາປ້ອນຊື່, ຊ່ອງທາງຕິດຕໍ່ ແລະ ຂໍ້ຄວາມກ່ອນສົ່ງ.",
        submitSuccess:
          "ຂອບໃຈ {name}! ຄຳຖາມກ່ຽວກັບ «{topic}» ຖືກບັນທຶກແລ້ວ. ສຳລັບເລື່ອງດ່ວນ ກະລຸນາໂທ +856 20 5550 2026 ຫຼື ຕິດຕໍ່ຫ້ອງ 101.",
        sendBtn: "ສົ່ງຂໍ້ຄວາມ",
        footerBrand: "NUOL DORMITORY HUB — ວິທະຍາເຂດດົງໂດກ",
        backToTop: "ກັບຂຶ້ນເທິງ ↑",
      },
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
