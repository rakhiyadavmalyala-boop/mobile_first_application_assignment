import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial demo data...');

  const email = 'demo@taskmaster.app';
  const salt = await bcrypt.genSalt(10);
  const password = await bcrypt.hash('password123', salt);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      password,
      name: 'Alex Mercer',
    },
  });

  console.log(`Demo user ready: ${user.email} (${user.id})`);

  // Clear existing tasks for clean seed
  await prisma.task.deleteMany({ where: { userId: user.id } });

  const tasksData = [
    {
      title: 'Review production deployment checklist',
      description: 'Validate API endpoints, SSL certificates, database migration scripts and load balancers.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2), // +2 days
      location: 'San Francisco',
      tags: JSON.stringify(['DevOps', 'Release']),
      attachments: JSON.stringify([
        {
          url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
          originalName: 'deployment-architecture.png',
          size: 142000,
          mimeType: 'image/png',
        },
      ]),
      userId: user.id,
    },
    {
      title: 'Outdoor server antenna field inspection',
      description: 'Check physical dish alignment, wind dampeners, and weatherproof seals on the telemetry mast.',
      status: 'PENDING',
      priority: 'URGENT',
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 18), // +18 hours
      location: 'London',
      tags: JSON.stringify(['FieldWork', 'Hardware']),
      attachments: null,
      userId: user.id,
    },
    {
      title: 'Finalize Q3 user engagement and analytics report',
      description: 'Aggregate monthly active users, conversion funnels, and retention cohort graphs.',
      status: 'COMPLETED',
      priority: 'MEDIUM',
      dueDate: new Date(Date.now() - 1000 * 60 * 60 * 24), // yesterday
      location: 'New York',
      tags: JSON.stringify(['Analytics', 'Marketing']),
      attachments: JSON.stringify([
        {
          url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
          originalName: 'q3-metrics-summary.pdf',
          size: 89000,
          mimeType: 'application/pdf',
        },
      ]),
      userId: user.id,
    },
    {
      title: 'Conduct Tokyo partner integration sync',
      description: 'Present REST API contract specs and OAuth2 flow diagrams to international engineering team.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4), // +4 days
      location: 'Tokyo',
      tags: JSON.stringify(['Partnership', 'API']),
      attachments: null,
      userId: user.id,
    },
    {
      title: 'Draft quarterly team retrospective slides',
      description: 'Gather feedback on sprint velocity, blocker resolutions, and upcoming technical debt milestones.',
      status: 'PENDING',
      priority: 'LOW',
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // +7 days
      location: 'Seattle',
      tags: JSON.stringify(['Planning', 'Team']),
      attachments: null,
      userId: user.id,
    },
  ];

  for (const t of tasksData) {
    await prisma.task.create({ data: t });
  }

  console.log(`Successfully seeded ${tasksData.length} sample tasks with locations and attachments!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
