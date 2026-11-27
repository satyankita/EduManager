const departmentDefinitions = [
  ["computer-science", "Computer Science"],
  ["information-technology", "Information Technology"],
  ["electronics", "Electronics"],
  ["mechanical-engineering", "Mechanical Engineering"],
  ["civil-engineering", "Civil Engineering"],
  ["electrical-engineering", "Electrical Engineering"],
  ["business-administration", "Business Administration"],
  ["commerce", "Commerce"],
  ["arts", "Arts"],
  ["science", "Science"],
  ["mathematics", "Mathematics"],
  ["physics", "Physics"],
  ["chemistry", "Chemistry"],
  ["biotechnology", "Biotechnology"],
  ["agriculture", "Agriculture"],
  ["education", "Education"],
  ["nursing", "Nursing"],
  ["pharmacy", "Pharmacy"],
  ["law", "Law"],
  ["architecture", "Architecture"],
  ["design", "Design"],
  ["economics", "Economics"],
  ["psychology", "Psychology"],
  ["environmental-science", "Environmental Science"],
  ["public-health", "Public Health"],
  ["social-work", "Social Work"],
];

const courseDefinitions = [
  ["bca", "BCA", "BCA", "computer-science", 3],
  ["mca", "MCA", "MCA", "computer-science", 2],
  ["bsc-computer-science", "B.Sc Computer Science", "BSC-CS", "computer-science", 3],
  ["msc-computer-science", "M.Sc Computer Science", "MSC-CS", "computer-science", 2],
  ["btech-computer-science", "B.Tech Computer Science", "BTECH-CS", "computer-science", 4],
  ["mtech-computer-science", "M.Tech Computer Science", "MTECH-CS", "computer-science", 2],
  ["bsc-information-technology", "B.Sc Information Technology", "BSC-IT", "information-technology", 3],
  ["msc-information-technology", "M.Sc Information Technology", "MSC-IT", "information-technology", 2],
  ["btech-information-technology", "B.Tech Information Technology", "BTECH-IT", "information-technology", 4],
  ["btech-electronics", "B.Tech Electronics and Communication", "BTECH-EC", "electronics", 4],
  ["mtech-electronics", "M.Tech Electronics", "MTECH-EC", "electronics", 2],
  ["bsc-electronics", "B.Sc Electronics", "BSC-EL", "electronics", 3],
  ["btech-mechanical", "B.Tech Mechanical Engineering", "BTECH-ME", "mechanical-engineering", 4],
  ["mtech-mechanical", "M.Tech Mechanical Engineering", "MTECH-ME", "mechanical-engineering", 2],
  ["diploma-mechanical", "Diploma in Mechanical Engineering", "DIP-ME", "mechanical-engineering", 3],
  ["btech-civil", "B.Tech Civil Engineering", "BTECH-CE", "civil-engineering", 4],
  ["mtech-civil", "M.Tech Civil Engineering", "MTECH-CE", "civil-engineering", 2],
  ["btech-electrical", "B.Tech Electrical Engineering", "BTECH-EE", "electrical-engineering", 4],
  ["mtech-electrical", "M.Tech Electrical Engineering", "MTECH-EE", "electrical-engineering", 2],
  ["bba", "BBA", "BBA", "business-administration", 3],
  ["mba", "MBA", "MBA", "business-administration", 2],
  ["pgdm", "PGDM", "PGDM", "business-administration", 2],
  ["bcom", "B.Com", "BCOM", "commerce", 3],
  ["mcom", "M.Com", "MCOM", "commerce", 2],
  ["ba", "BA", "BA", "arts", 3],
  ["ma", "MA", "MA", "arts", 2],
  ["bsc", "B.Sc", "BSC", "science", 3],
  ["msc", "M.Sc", "MSC", "science", 2],
  ["bsc-mathematics", "B.Sc Mathematics", "BSC-MATH", "mathematics", 3],
  ["msc-mathematics", "M.Sc Mathematics", "MSC-MATH", "mathematics", 2],
  ["bsc-physics", "B.Sc Physics", "BSC-PHY", "physics", 3],
  ["msc-physics", "M.Sc Physics", "MSC-PHY", "physics", 2],
  ["bsc-chemistry", "B.Sc Chemistry", "BSC-CHEM", "chemistry", 3],
  ["msc-chemistry", "M.Sc Chemistry", "MSC-CHEM", "chemistry", 2],
  ["bsc-biotechnology", "B.Sc Biotechnology", "BSC-BIOTECH", "biotechnology", 3],
  ["msc-biotechnology", "M.Sc Biotechnology", "MSC-BIOTECH", "biotechnology", 2],
  ["bsc-agriculture", "B.Sc Agriculture", "BSC-AGRI", "agriculture", 4],
  ["msc-agriculture", "M.Sc Agriculture", "MSC-AGRI", "agriculture", 2],
  ["bed", "B.Ed", "BED", "education", 2],
  ["med", "M.Ed", "MED", "education", 2],
  ["bsc-nursing", "B.Sc Nursing", "BSC-NURS", "nursing", 4],
  ["gnm", "General Nursing and Midwifery", "GNM", "nursing", 3],
  ["bpharm", "B.Pharm", "BPHARM", "pharmacy", 4],
  ["mpharm", "M.Pharm", "MPHARM", "pharmacy", 2],
  ["llb", "LL.B", "LLB", "law", 3],
  ["llm", "LL.M", "LLM", "law", 2],
  ["barch", "B.Arch", "BARCH", "architecture", 5],
  ["march", "M.Arch", "MARCH", "architecture", 2],
  ["bdes", "B.Des", "BDES", "design", 4],
  ["mdes", "M.Des", "MDES", "design", 2],
  ["ba-economics", "BA Economics", "BA-ECON", "economics", 3],
  ["ma-economics", "MA Economics", "MA-ECON", "economics", 2],
  ["ba-psychology", "BA Psychology", "BA-PSY", "psychology", 3],
  ["ma-psychology", "MA Psychology", "MA-PSY", "psychology", 2],
  ["bsc-environmental-science", "B.Sc Environmental Science", "BSC-ENV", "environmental-science", 3],
  ["msc-environmental-science", "M.Sc Environmental Science", "MSC-ENV", "environmental-science", 2],
  ["bph", "Bachelor of Public Health", "BPH", "public-health", 4],
  ["mph", "Master of Public Health", "MPH", "public-health", 2],
  ["bsw", "Bachelor of Social Work", "BSW", "social-work", 3],
  ["msw", "Master of Social Work", "MSW", "social-work", 2],
];

export function getDefaultDepartments() {
  return departmentDefinitions.map(([id, name]) => ({
    id: `department-${id}`,
    name,
    description: "",
    status: "active",
  }));
}

export function getDefaultCourses(departments) {
  const departmentByName = new Map(
    departments.map((department) => [
      department.name.trim().toLocaleLowerCase(),
      department,
    ])
  );
  const defaultDepartments = new Map(
    departmentDefinitions.map(([slug, name]) => [
      slug,
      departmentByName.get(name.toLocaleLowerCase()),
    ])
  );

  return courseDefinitions.flatMap(([id, name, code, departmentSlug, durationYears]) => {
    const department = defaultDepartments.get(departmentSlug);
    if (!department) return [];

    return [{
      id: `course-${id}`,
      name,
      code,
      departmentId: department.id,
      description: "",
      durationYears,
      status: "active",
    }];
  });
}
