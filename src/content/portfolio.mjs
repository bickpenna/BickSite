import { readDocument, readText, readOptionalText, readList } from './validation.mjs';

/** @param {unknown} value @param {string} field */
function readDate(value, field) {
  const date = readOptionalText(value, field);
  if (!date) return '';
  const [year, month = '01', day = '01'] = date.split('-');
  const calendarDate = `${year}-${month}-${day}`;
  const timestamp = Date.parse(calendarDate);
  if (!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(date) || !Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== calendarDate) {
    throw new TypeError(`${field}: data non valida.`);
  }
  return date;
}

/** @param {Record<string, unknown>} entry @param {boolean} requiredStart */
function readPeriod(entry, requiredStart) {
  const startDate = readDate(entry.startDate, 'startDate');
  const endDate = readDate(entry.endDate, 'endDate');
  const periodLabel = readOptionalText(entry.periodLabel, 'periodLabel');
  if (requiredStart && !startDate && !periodLabel) throw new TypeError('startDate: indicare una data iniziale o una nota sul periodo.');
  const precision = Math.min(startDate.length, endDate.length);
  if (startDate && endDate && endDate.slice(0, precision) < startDate.slice(0, precision)) throw new TypeError('endDate: precede la data di inizio.');
  return { startDate, endDate, periodLabel };
}

/** @param {unknown} value */
export function readProfile(value) {
  const entry = readDocument(value, 'profile');
  const contactEmail = readOptionalText(entry.contactEmail, 'contactEmail');
  const emailParts = contactEmail.split('@');
  const domainParts = (emailParts[1] ?? '').split('.');
  if (contactEmail && (emailParts.length !== 2 || !emailParts[0] || /\s/.test(contactEmail) || domainParts.length < 2 || domainParts.some((part) => part.length === 0))) {
    throw new TypeError('contactEmail: email non valida.');
  }
  return {
    name: readText(entry.name, 'name'),
    headline: readText(entry.headline, 'headline'),
    biography: readOptionalText(entry.biography, 'biography'),
    location: readOptionalText(entry.location, 'location'),
    contactEmail,
    contactPhone: readOptionalText(entry.contactPhone, 'contactPhone'),
    experiences: readList(entry.experiences, 'experiences').map((value) => {
      const experience = readDocument(value, 'experience');
      const category = readOptionalText(experience.category, 'category') || 'work';
      if (!['work', 'technical', 'institutional', 'volunteering'].includes(category)) throw new TypeError('category: sezione del CV non valida.');
      return {
        role: readText(experience.role, 'role'),
        organization: readText(experience.organization, 'organization'),
        category,
        ...readPeriod(experience, true),
        description: readOptionalText(experience.description, 'description'),
      };
    }),
    education: readList(entry.education, 'education').map((value) => {
      const education = readDocument(value, 'education');
      return {
        qualification: readText(education.qualification, 'qualification'),
        institution: readText(education.institution, 'institution'),
        ...readPeriod(education, false),
        description: readOptionalText(education.description, 'description'),
      };
    }),
    skills: readList(entry.skills, 'skills').map((value) => readText(value, 'skill')),
    languages: readList(entry.languages, 'languages').map((value) => readText(value, 'language')),
    drivingLicenses: readList(entry.drivingLicenses, 'drivingLicenses').map((value) => readText(value, 'drivingLicense')),
    interests: readList(entry.interests, 'interests').map((value) => readText(value, 'interest')),
    declarations: readOptionalText(entry.declarations, 'declarations'),
    projectSlugs: readList(entry.projectSlugs, 'projectSlugs').filter((value) => value != null).map(readProjectSlug),
  };
}

/** @param {unknown} value */
export function readProjectSlug(value) {
  const slug = readText(value, 'slug');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new TypeError('slug: percorso progetto non valido.');
  return slug;
}

/** @param {unknown} value */
export function readProject(value) {
  if (value === null) return null;
  const entry = readDocument(value, 'project');
  const order = entry.order ?? 0;
  if (typeof order !== 'number' || !Number.isSafeInteger(order) || order < 0) {
    throw new TypeError('order: è richiesto un intero non negativo.');
  }
  return {
    title: readText(entry.title, 'title'),
    slug: readProjectSlug(entry.slug),
    summary: readText(entry.summary, 'summary'),
    role: readOptionalText(entry.role, 'role'),
    technologies: readList(entry.technologies, 'technologies').map((value) => readText(value, 'technology')),
    body: readOptionalText(entry.body, 'body'),
    order,
  };
}

/** @param {unknown} value */
export function readProjects(value) {
  if (!Array.isArray(value)) throw new TypeError('projects: è richiesto un elenco.');
  const slugs = new Set();
  const projects = value.map((value) => {
    const project = readProject(value);
    if (!project) throw new TypeError('projects: documento progetto assente.');
    if (slugs.has(project.slug)) throw new TypeError('projects: percorso progetto duplicato.');
    slugs.add(project.slug);
    return project;
  });
  return projects.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'it'));
}
