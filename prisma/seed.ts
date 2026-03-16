/**
 * Prisma Seed Script
 * Run with: npx prisma db seed
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Admin User',
      bio: 'Portfolio owner and creator',
      role: 'ADMIN',
    },
  });

  console.log(`✓ Created user: ${user.email} (ID: ${user.id})`);

  // Create blog posts
  const blogPost1 = await prisma.blogPost.create({
    data: {
      slug: 'building-design-system',
      title: 'Building a Design System from Scratch',
      excerpt:
        'How I approached creating a cohesive design system for a growing product, from tokens to components.',
      content: `A design system is more than a component library. It's the shared language between design and engineering — a set of constraints that paradoxically gives you more freedom.

When your product grows beyond a handful of pages, inconsistencies start to creep in. Buttons look slightly different across pages. Spacing feels arbitrary. Colors multiply without reason.

A design system solves this by establishing design tokens, reusable components, patterns, and guidelines.

I always start with tokens. They're the foundation everything else builds on.

Every component should reference tokens, never hardcoded values. This makes theming and dark mode trivial.

After implementing a proper design system, our team shipped features faster with fewer design reviews.`,
      tags: ['Design', 'Frontend'],
      readTime: 8,
      published: true,
      authorId: user.id,
    },
  });

  const blogPost2 = await prisma.blogPost.create({
    data: {
      slug: 'switched-to-vite',
      title: 'Why I Switched to Vite for All My Projects',
      excerpt:
        'After years of webpack, I made the switch to Vite. Here\'s what changed and why I\'m not going back.',
      content: `After years of configuring webpack, I switched to Vite and haven't looked back.

The Pain of Webpack: Don't get me wrong — webpack is powerful. But that power comes at a cost: complexity. Configuration files that span hundreds of lines, plugins for everything, slow cold starts.

What Vite Gets Right:
- Native ES modules in development — no bundling required
- Lightning-fast HMR — changes reflect in milliseconds
- Sensible defaults — works out of the box for most projects
- Rollup under the hood — battle-tested bundling for production

My development server now starts in under 300ms. HMR is near-instant. The configuration file is 20 lines instead of 200.

Sometimes the best tool is the simplest one.`,
      tags: ['Tools', 'Frontend'],
      readTime: 5,
      published: true,
      authorId: user.id,
    },
  });

  const blogPost3 = await prisma.blogPost.create({
    data: {
      slug: 'what-happens-when-you-type-google-com',
      title: 'What Actually Happens When You Type `www.google.com` in Your Browser?',
      excerpt:
        'A behind-the-scenes walkthrough of DNS, TCP/TLS, load balancing, and distributed systems that power a simple URL request.',
      content: `Most of us type a URL and press Enter without thinking about the complex distributed systems working behind the scenes. But that single action triggers a fascinating chain of networking, DNS resolution, and large-scale infrastructure processes.

DNS Resolution (Domain Name → IP Address):
Humans prefer domain names like www.google.com, but computers communicate using IP addresses.

When you type a URL, the browser first checks whether the IP address is cached locally in the browser cache, operating system cache, or router cache.

If it isn't found, the request is sent to a DNS Resolver. The DNS system then resolves the domain name by querying Root DNS Servers, Top-Level Domain servers, and Authoritative DNS Servers.

Finally, the resolver returns the IP address of Google's server to your browser.

Establishing a Network Connection:
Once the IP address is obtained, the browser establishes a connection using TCP (Transmission Control Protocol).

For secure websites like Google, a TLS handshake occurs to create an encrypted connection over HTTPS.

Sending the HTTP Request:
After the secure connection is established, the browser sends an HTTP/HTTPS request to the server.

Request Hits the Load Balancer:
In modern large-scale systems, requests do not directly reach application servers. Instead, they first go through a load balancer.

The load balancer acts as an intelligent traffic manager that distributes incoming requests across multiple backend servers.

Global Data Centers & Edge Infrastructure:
Google operates globally distributed data centers connected through high-speed private networks.

Using technologies such as GeoDNS routing, Anycast IP routing, and Content Delivery Networks (CDNs).

Your request is routed to the closest available data center, minimizing latency and improving response time.`,
      tags: ['Networking', 'Systems', 'Web'],
      readTime: 7,
      published: true,
      authorId: user.id,
    },
  });

  console.log(`✓ Created ${[blogPost1, blogPost2, blogPost3].length} blog posts`);

  // Create projects
  const project1 = await prisma.project.create({
    data: {
      slug: 'portfolio-website',
      title: 'Portfolio Website',
      description:
        'A modern portfolio showcasing projects and blog posts built with React, TypeScript, and Tailwind CSS. Features dark mode, responsive design, and smooth animations.',
      category: 'Web',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
      featured: true,
      githubUrl: 'https://github.com/yourusername/portfolio',
      demoUrl: 'https://portfolio.example.com',
      authorId: user.id,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      slug: 'ecommerce-platform',
      title: 'E-commerce Platform',
      description:
        'Full-stack e-commerce solution with product catalog, shopping cart, and checkout system. Built with Node.js, PostgreSQL, and React.',
      category: 'Web',
      technologies: ['Node.js', 'Express', 'PostgreSQL', 'React', 'Stripe'],
      featured: true,
      githubUrl: 'https://github.com/yourusername/ecommerce',
      liveUrl: 'https://ecommerce.example.com',
      authorId: user.id,
    },
  });

  const project3 = await prisma.project.create({
    data: {
      slug: 'mobile-app',
      title: 'Mobile App',
      description:
        'Cross-platform mobile application for task management and collaboration. Built with React Native and Firebase.',
      category: 'Mobile',
      technologies: ['React Native', 'Firebase', 'Redux'],
      featured: false,
      githubUrl: 'https://github.com/yourusername/mobile-app',
      authorId: user.id,
    },
  });

  console.log(`✓ Created ${[project1, project2, project3].length} projects`);

  // Create sample contact messages
  const contact = await prisma.contactMessage.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      subject: 'Interested in collaboration',
      message: 'Hi, I am interested in collaborating on a project. Please get back to me soon.',
    },
  });

  console.log(`✓ Created sample contact message`);

  console.log('✅ Database seeded successfully!');
  console.log(`\n🔐 Admin Login Credentials:`);
  console.log(`  Email: admin@example.com`);
  console.log(`  Password: admin123`);
  console.log(`\n💡 Login to get JWT token:`);
  console.log(`  POST /api/auth/login`);
  console.log(`  Body: {"email": "admin@example.com", "password": "admin123"}\n`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
