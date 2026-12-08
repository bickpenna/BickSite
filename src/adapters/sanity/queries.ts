// Explicit projections form the CMS boundary: no document metadata or unresolved references.
const image = '{alt, caption, asset->{url}}';
export const profileQuery = `*[_type == "portfolioProfile" && _id == "portfolioProfile"][0]{
  firstName, lastName, nickname, headline, shortBio, fullBio, image${image},
  location{city, region, country}, contacts{email{value, isPublic}, phone{value, isPublic}},
  socials[]{platform, handle, url, featured}
}`;

const experience = '{role, organization, employmentType, location, startDate, endDate, isCurrent, periodLabel, summary, highlights}';
export const resumeQuery = `*[_type == "portfolioResume" && _id == "portfolioResume"][0]{
  work[]${experience}, volunteer[]${experience},
  education[]{institution, department, degree, fieldOfStudy, startDate, endDate, isCurrent, notes},
  skillGroups[]{category, items[]{name, level, featured}}, languages[]{language, fluency},
  licenses[]{title, issuer, year, notes}
}`;

const projectFields = `{
  id, title, "slug": slug.current, summary, description, role, year, featured, tags, stack,
  story[]{title, paragraphs, images[]${image}},
  links{liveUrl, repoUrl, demoUrl},
  redesignComparison{beforeImage${image}, afterImage${image}}, gallery[]${image}
}`;
export const projectsQuery = `*[_type == "portfolioProject"] | order(order asc, title asc, id asc) ${projectFields}`;
// Fetch two matches so duplicate slugs fail instead of returning an arbitrary document.
export const projectQuery = `*[_type == "portfolioProject" && slug.current == $slug][0...2]${projectFields}`;
