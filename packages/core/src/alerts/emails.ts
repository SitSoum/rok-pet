import { enqueue, JOBS } from '../shared/queue';

// Every email Rok Pet sends, in English and Khmer. The worker sends them (send-email job),
// so a mail server that is down for a minute loses nothing. Each one says why it came.

export type Locale = 'en' | 'km';

type Templates = {
  finishReport: { link: string };
  matchFound: { petName: string; likely: boolean; place: string; link: string; postsLink: string };
  claimToFinder: { link: string };
  claimExpired: { petName: string; link: string };
  claimAnswered: { yes: boolean; petName: string; link: string };
  savedSearchAlert: { count: number; link: string; stopLink: string };
};
export type EmailTemplate = keyof Templates;
export type EmailJob<T extends EmailTemplate = EmailTemplate> = { to: string; locale: Locale; template: T; data: Templates[T] };

// =========================
// TEXT
// =========================
const text: { [L in Locale]: { [T in EmailTemplate]: (d: Templates[T]) => { subject: string; body: string } } } = {
  en: {
    finishReport: (d) => ({
      subject: 'Finish your found report on Rok Pet',
      body: `Thank you for reporting a found pet. Your report is up now.\n\nThe owner can only call you after you sign in and check your phone. It takes a minute:\n${d.link}\n\nUnfinished reports are hidden after 48 hours.\n\nYou got this because you reported a found pet on Rok Pet.`,
    }),
    matchFound: (d) => ({
      subject: d.likely ? `A found pet looks like ${d.petName}` : `A found pet nearby might be ${d.petName}`,
      body: `${d.likely ? `A new found report looks like ${d.petName}.` : `A new found report nearby might be ${d.petName}. Check the photos.`}\nWhere: ${d.place}\n\nSee it and decide:\n${d.link}\n\nStay safe: never pay anyone before you see your pet.\n\nPet back home? Close your post and these emails stop: ${d.postsLink}`,
    }),
    claimToFinder: (d) => ({
      subject: 'Someone says the pet you found is theirs',
      body: `They sent an answer only the owner would know. Your phone number stays hidden until you say yes.\n\nCheck their answer:\n${d.link}\n\nThis link works for 3 days. You got this because you reported a found pet on Rok Pet.`,
    }),
    claimExpired: (d) => ({
      subject: 'The finder did not answer in time',
      body: `The finder did not answer your claim for ${d.petName} in 3 days. Their report is still open, and you can send your claim again:\n${d.link}\n\nNever pay anyone before you see your pet.`,
    }),
    claimAnswered: (d) => ({
      subject: d.yes ? `The finder said yes: it is ${d.petName}` : 'The finder said it is not a match',
      body: d.yes
        ? `Good news. The finder says the pet matches ${d.petName}. You can call each other now:\n${d.link}\n\nMeet in a public place. Never pay before you see your pet.`
        : `The finder checked and says this is not ${d.petName}. We are sorry. We keep looking for you:\n${d.link}`,
    }),
    savedSearchAlert: (d) => ({
      subject: `${d.count} new ${d.count === 1 ? 'post matches' : 'posts match'} your saved search`,
      body: `New posts match your saved search on Rok Pet:\n${d.link}\n\nAlerts stop on their own after 30 days.\nStop now (no sign-in needed): ${d.stopLink}`,
    }),
  },
  km: {
    finishReport: (d) => ({
      subject: 'បញ្ចប់របាយការណ៍សត្វដែលអ្នករកឃើញ នៅលើ Rok Pet',
      body: `អរគុណសម្រាប់ការរាយការណ៍សត្វដែលអ្នករកឃើញ។ របាយការណ៍របស់អ្នកបានបង្ហោះហើយ។\n\nម្ចាស់អាចទូរសព្ទមកអ្នកបាន លុះត្រាតែអ្នកចូលគណនី និងផ្ទៀងផ្ទាត់លេខទូរសព្ទ។ ចំណាយពេលតែមួយនាទី៖\n${d.link}\n\nរបាយការណ៍ដែលមិនទាន់បញ្ចប់ នឹងត្រូវលាក់ក្រោយ 48 ម៉ោង។\n\nអ្នកទទួលបានអ៊ីមែលនេះ ព្រោះអ្នកបានរាយការណ៍សត្វដែលរកឃើញនៅលើ Rok Pet។`,
    }),
    matchFound: (d) => ({
      subject: d.likely ? `មានសត្វដែលគេរកឃើញ មើលទៅដូច ${d.petName}` : `សត្វដែលគេរកឃើញនៅជិតនេះ អាចជា ${d.petName}`,
      body: `${d.likely ? `របាយការណ៍ថ្មីមួយមើលទៅដូច ${d.petName}។` : `របាយការណ៍ថ្មីមួយនៅជិតនេះ អាចជា ${d.petName}។ សូមពិនិត្យរូបថត។`}\nទីកន្លែង៖ ${d.place}\n\nមើល ហើយសម្រេចចិត្ត៖\n${d.link}\n\nសុវត្ថិភាព៖ កុំបង់ប្រាក់ឱ្យនរណាម្នាក់ មុនពេលអ្នកឃើញសត្វរបស់អ្នក។\n\nសត្វរបស់អ្នកត្រឡប់មកផ្ទះវិញហើយ? បិទការបង្ហោះរបស់អ្នក ហើយអ៊ីមែលទាំងនេះនឹងឈប់៖ ${d.postsLink}`,
    }),
    claimExpired: (d) => ({
      subject: 'អ្នករកឃើញមិនបានឆ្លើយទាន់ពេលទេ',
      body: `អ្នករកឃើញមិនបានឆ្លើយការទាមទាររបស់អ្នកសម្រាប់ ${d.petName} ក្នុងរយៈពេល 3 ថ្ងៃ។ របាយការណ៍របស់គេនៅតែបើក ហើយអ្នកអាចផ្ញើការទាមទារម្តងទៀតបាន៖\n${d.link}\n\nកុំបង់ប្រាក់ឱ្យនរណាម្នាក់ មុនពេលអ្នកឃើញសត្វរបស់អ្នក។`,
    }),
    claimToFinder: (d) => ({
      subject: 'មាននរណាម្នាក់និយាយថា សត្វដែលអ្នករកឃើញជារបស់គេ',
      body: `គេបានផ្ញើចម្លើយដែលមានតែម្ចាស់ទេដែលដឹង។ លេខទូរសព្ទរបស់អ្នកនៅតែលាក់ រហូតដល់អ្នកឆ្លើយថាបាទ/ចាស។\n\nពិនិត្យចម្លើយរបស់គេ៖\n${d.link}\n\nតំណនេះប្រើបាន 3 ថ្ងៃ។`,
    }),
    claimAnswered: (d) => ({
      subject: d.yes ? `អ្នករកឃើញបាននិយាយថា ត្រូវហើយ គឺ ${d.petName}` : 'អ្នករកឃើញបាននិយាយថា មិនត្រូវគ្នាទេ',
      body: d.yes
        ? `ដំណឹងល្អ។ អ្នករកឃើញនិយាយថា សត្វនេះត្រូវនឹង ${d.petName}។ ឥឡូវអ្នកអាចទូរសព្ទទៅគ្នាបានហើយ៖\n${d.link}\n\nជួបគ្នានៅកន្លែងសាធារណៈ។ កុំបង់ប្រាក់មុនពេលឃើញសត្វរបស់អ្នក។`
        : `អ្នករកឃើញបានពិនិត្យ ហើយនិយាយថា នេះមិនមែន ${d.petName} ទេ។ យើងសូមអភ័យទោស។ យើងនៅតែបន្តស្វែងរកឱ្យអ្នក៖\n${d.link}`,
    }),
    savedSearchAlert: (d) => ({
      subject: `មានការបង្ហោះថ្មី ${d.count} ត្រូវនឹងការស្វែងរកដែលអ្នកបានរក្សាទុក`,
      body: `ការបង្ហោះថ្មីត្រូវនឹងការស្វែងរករបស់អ្នក នៅលើ Rok Pet៖\n${d.link}\n\nការជូនដំណឹងឈប់ដោយខ្លួនឯងក្រោយ 30 ថ្ងៃ។\nបញ្ឈប់ឥឡូវនេះ (មិនចាំបាច់ចូលគណនី)៖ ${d.stopLink}`,
    }),
  },
};

export function renderEmail<T extends EmailTemplate>(job: EmailJob<T>): { subject: string; text: string } {
  const make = text[job.locale][job.template] as (d: Templates[T]) => { subject: string; body: string };
  const { subject, body } = make(job.data);
  return { subject, text: body };
}

// =========================
// QUEUE
// =========================
export async function queueEmail<T extends EmailTemplate>(job: EmailJob<T>): Promise<void> {
  await enqueue(JOBS.sendEmail, job);
}

// =========================
// SEND (the worker's send-email job)
// =========================
export async function deliverEmail(job: EmailJob): Promise<void> {
  const { sendEmail } = await import('@rokpet/clients/email');
  const { subject, text: body } = renderEmail(job);
  await sendEmail({ to: job.to, subject, text: body });
}

// A pet with no name is "your pet" in the email's language
export function petNameFor(name: string | null, locale: Locale): string {
  return name ?? (locale === 'km' ? 'សត្វរបស់អ្នក' : 'your pet');
}
