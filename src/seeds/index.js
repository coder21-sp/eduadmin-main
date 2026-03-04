const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const { User, Category, Course, Module, Lesson } = require('../models');
const config = require('../config');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongoose.url);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Course.deleteMany({}),
      Module.deleteMany({}),
      Lesson.deleteMany({}),
    ]);

    // Create admin user
    // Note: Passwords are plain text - the User model pre-save hook will hash them
    console.log('Creating users...');

    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@eduadmin.com',
      password: 'Admin@123',
      role: 'admin',
      isActive: true,
      isEmailVerified: true,
    });

    const instructor = await User.create({
      firstName: 'John',
      lastName: 'Instructor',
      email: 'instructor@eduadmin.com',
      password: 'Instructor@123',
      role: 'instructor',
      isActive: true,
      isEmailVerified: true,
      bio: 'Experienced software developer with 10+ years of teaching experience.',
    });

    const student = await User.create({
      firstName: 'Jane',
      lastName: 'Student',
      email: 'student@eduadmin.com',
      password: 'Student@123',
      role: 'student',
      isActive: true,
      isEmailVerified: true,
    });

    // Create categories
    console.log('Creating categories...');
    const categories = await Category.create([
      { name: 'Web Development', description: 'Learn to build websites and web applications', order: 1 },
      { name: 'Mobile Development', description: 'Build iOS and Android applications', order: 2 },
      { name: 'Data Science', description: 'Learn data analysis and machine learning', order: 3 },
      { name: 'DevOps', description: 'Learn cloud and deployment technologies', order: 4 },
      { name: 'Design', description: 'UI/UX and graphic design courses', order: 5 },
    ]);

    // Create a second instructor
    const instructor2 = await User.create({
      firstName: 'Sarah',
      lastName: 'Teacher',
      email: 'sarah@eduadmin.com',
      password: 'Instructor@123',
      role: 'instructor',
      isActive: true,
      isEmailVerified: true,
      bio: 'Full-stack developer and cloud architect specializing in modern web technologies.',
    });

    // Helper to create a full course with modules and lessons
    async function createFullCourse(courseData, modulesData) {
      const course = await Course.create(courseData);
      for (const modData of modulesData) {
        const { lessons: lessonsList, ...modFields } = modData;
        const mod = await Module.create({ ...modFields, course: course._id });
        if (lessonsList) {
          for (const lessonData of lessonsList) {
            await Lesson.create({ ...lessonData, module: mod._id, course: course._id });
          }
        }
      }
      await course.updateDuration();
      return course;
    }

    console.log('Creating courses...');

    // Course 1: Node.js
    await createFullCourse(
      {
        title: 'Complete Node.js Developer Course',
        description: 'Learn Node.js from scratch to advanced level. Build real-world applications with Express, MongoDB, and more.',
        shortDescription: 'Master Node.js and build production-ready applications',
        instructor: instructor._id,
        category: categories[0]._id,
        price: 49.99,
        discountPrice: 29.99,
        level: 'beginner',
        requirements: ['Basic JavaScript knowledge', 'Understanding of HTML & CSS', 'A computer with internet access'],
        learningOutcomes: ['Build RESTful APIs with Node.js and Express', 'Work with MongoDB and Mongoose', 'Implement authentication and authorization', 'Deploy applications to production'],
        tags: ['nodejs', 'express', 'mongodb', 'javascript', 'api'],
        status: 'published', isPublished: true, publishedAt: new Date(),
      },
      [
        {
          title: 'Introduction to Node.js', description: 'Getting started with Node.js fundamentals', order: 0, isPublished: true,
          lessons: [
            { title: 'What is Node.js?', description: 'Introduction to Node.js and its ecosystem', order: 0, type: 'video', duration: 15, isPreview: true, isPublished: true, content: { videoUrl: 'https://example.com/video1.mp4', videoProvider: 'local' } },
            { title: 'Setting up Your Development Environment', description: 'Installing Node.js and configuring your IDE', order: 1, type: 'video', duration: 20, isPublished: true, content: { videoUrl: 'https://example.com/video2.mp4', videoProvider: 'local' } },
            { title: 'Your First Node.js Application', description: 'Creating and running your first Node.js app', order: 2, type: 'video', duration: 25, isPublished: true, content: { videoUrl: 'https://example.com/video3.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'Working with Express.js', description: 'Building web servers and APIs with Express', order: 1, isPublished: true,
          lessons: [
            { title: 'Introduction to Express.js', description: 'Understanding Express.js framework', order: 0, type: 'video', duration: 18, isPublished: true, content: { videoUrl: 'https://example.com/video4.mp4', videoProvider: 'local' } },
            { title: 'Creating RESTful Routes', description: 'Building REST API endpoints', order: 1, type: 'video', duration: 30, isPublished: true, content: { videoUrl: 'https://example.com/video5.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'MongoDB & Mongoose', description: 'Database integration with MongoDB', order: 2, isPublished: true,
          lessons: [
            { title: 'MongoDB Basics', description: 'Introduction to MongoDB database', order: 0, type: 'video', duration: 22, isPublished: true, content: { videoUrl: 'https://example.com/video6.mp4', videoProvider: 'local' } },
          ],
        },
      ]
    );

    // Course 2: React
    await createFullCourse(
      {
        title: 'React - The Complete Guide',
        description: 'Dive into React.js and learn how to build modern, fast single-page applications. Covers hooks, context, Redux, routing, and testing with real project examples.',
        shortDescription: 'Build powerful SPAs with React, hooks, and Redux',
        instructor: instructor2._id,
        category: categories[0]._id,
        price: 59.99,
        discountPrice: 34.99,
        level: 'intermediate',
        requirements: ['Solid JavaScript (ES6+) skills', 'HTML and CSS fundamentals'],
        learningOutcomes: ['Build single-page applications with React', 'Manage state with hooks and Redux', 'Implement client-side routing', 'Write tests for React components'],
        tags: ['react', 'javascript', 'frontend', 'redux', 'hooks'],
        status: 'published', isPublished: true, publishedAt: new Date(),
      },
      [
        {
          title: 'React Fundamentals', description: 'Core concepts of React', order: 0, isPublished: true,
          lessons: [
            { title: 'JSX and Components', description: 'Understanding JSX syntax and component structure', order: 0, type: 'video', duration: 20, isPreview: true, isPublished: true, content: { videoUrl: 'https://example.com/react1.mp4', videoProvider: 'local' } },
            { title: 'Props and State', description: 'Passing data and managing state', order: 1, type: 'video', duration: 25, isPublished: true, content: { videoUrl: 'https://example.com/react2.mp4', videoProvider: 'local' } },
            { title: 'Event Handling', description: 'Handling user interactions in React', order: 2, type: 'video', duration: 18, isPublished: true, content: { videoUrl: 'https://example.com/react3.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'Hooks in Depth', description: 'Master React hooks', order: 1, isPublished: true,
          lessons: [
            { title: 'useState and useEffect', description: 'The two most essential hooks', order: 0, type: 'video', duration: 30, isPublished: true, content: { videoUrl: 'https://example.com/react4.mp4', videoProvider: 'local' } },
            { title: 'Custom Hooks', description: 'Building reusable hook logic', order: 1, type: 'video', duration: 22, isPublished: true, content: { videoUrl: 'https://example.com/react5.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'State Management with Redux', description: 'Centralized state management', order: 2, isPublished: true,
          lessons: [
            { title: 'Redux Toolkit Setup', description: 'Setting up Redux the modern way', order: 0, type: 'video', duration: 28, isPublished: true, content: { videoUrl: 'https://example.com/react6.mp4', videoProvider: 'local' } },
            { title: 'Async Actions with Thunks', description: 'Handling async logic in Redux', order: 1, type: 'video', duration: 24, isPublished: true, content: { videoUrl: 'https://example.com/react7.mp4', videoProvider: 'local' } },
          ],
        },
      ]
    );

    // Course 3: Python Data Science
    await createFullCourse(
      {
        title: 'Python for Data Science and Machine Learning',
        description: 'Learn Python programming for data analysis, visualization, and machine learning. Work with NumPy, Pandas, Matplotlib, Scikit-learn, and real datasets.',
        shortDescription: 'Data analysis and ML with Python, Pandas, and Scikit-learn',
        instructor: instructor._id,
        category: categories[2]._id,
        price: 69.99,
        discountPrice: 39.99,
        level: 'intermediate',
        requirements: ['Basic Python knowledge', 'High school math'],
        learningOutcomes: ['Analyze data with Pandas and NumPy', 'Create visualizations with Matplotlib', 'Build machine learning models', 'Work with real-world datasets'],
        tags: ['python', 'data-science', 'machine-learning', 'pandas', 'numpy'],
        status: 'published', isPublished: true, publishedAt: new Date(),
      },
      [
        {
          title: 'Python Data Essentials', description: 'Python tools for data work', order: 0, isPublished: true,
          lessons: [
            { title: 'NumPy Arrays', description: 'Working with numerical arrays', order: 0, type: 'video', duration: 25, isPreview: true, isPublished: true, content: { videoUrl: 'https://example.com/ds1.mp4', videoProvider: 'local' } },
            { title: 'Pandas DataFrames', description: 'Data manipulation with Pandas', order: 1, type: 'video', duration: 35, isPublished: true, content: { videoUrl: 'https://example.com/ds2.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'Data Visualization', description: 'Creating charts and plots', order: 1, isPublished: true,
          lessons: [
            { title: 'Matplotlib Basics', description: 'Building plots with Matplotlib', order: 0, type: 'video', duration: 20, isPublished: true, content: { videoUrl: 'https://example.com/ds3.mp4', videoProvider: 'local' } },
            { title: 'Seaborn for Statistical Plots', description: 'Advanced statistical visualizations', order: 1, type: 'video', duration: 22, isPublished: true, content: { videoUrl: 'https://example.com/ds4.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'Machine Learning', description: 'Intro to ML with Scikit-learn', order: 2, isPublished: true,
          lessons: [
            { title: 'Linear Regression', description: 'Your first ML model', order: 0, type: 'video', duration: 30, isPublished: true, content: { videoUrl: 'https://example.com/ds5.mp4', videoProvider: 'local' } },
            { title: 'Classification with Decision Trees', description: 'Classifying data points', order: 1, type: 'video', duration: 28, isPublished: true, content: { videoUrl: 'https://example.com/ds6.mp4', videoProvider: 'local' } },
          ],
        },
      ]
    );

    // Course 4: React Native Mobile
    await createFullCourse(
      {
        title: 'React Native - Build Mobile Apps',
        description: 'Build cross-platform mobile applications for iOS and Android using React Native. Learn navigation, native APIs, state management, and app deployment.',
        shortDescription: 'Create iOS and Android apps with React Native',
        instructor: instructor2._id,
        category: categories[1]._id,
        price: 54.99,
        level: 'intermediate',
        requirements: ['React fundamentals', 'JavaScript ES6+', 'Basic command line usage'],
        learningOutcomes: ['Build cross-platform mobile apps', 'Use React Navigation', 'Access native device features', 'Publish apps to App Store and Google Play'],
        tags: ['react-native', 'mobile', 'ios', 'android', 'javascript'],
        status: 'published', isPublished: true, publishedAt: new Date(),
      },
      [
        {
          title: 'Getting Started', description: 'Setup and first app', order: 0, isPublished: true,
          lessons: [
            { title: 'Environment Setup', description: 'Setting up React Native CLI and emulators', order: 0, type: 'video', duration: 20, isPreview: true, isPublished: true, content: { videoUrl: 'https://example.com/rn1.mp4', videoProvider: 'local' } },
            { title: 'Core Components', description: 'View, Text, Image, and ScrollView', order: 1, type: 'video', duration: 25, isPublished: true, content: { videoUrl: 'https://example.com/rn2.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'Navigation & State', description: 'App navigation and data flow', order: 1, isPublished: true,
          lessons: [
            { title: 'React Navigation', description: 'Stack, tab, and drawer navigators', order: 0, type: 'video', duration: 30, isPublished: true, content: { videoUrl: 'https://example.com/rn3.mp4', videoProvider: 'local' } },
            { title: 'State Management Patterns', description: 'Context API and Redux in mobile', order: 1, type: 'video', duration: 25, isPublished: true, content: { videoUrl: 'https://example.com/rn4.mp4', videoProvider: 'local' } },
          ],
        },
      ]
    );

    // Course 5: Docker & Kubernetes
    await createFullCourse(
      {
        title: 'Docker and Kubernetes: The Complete Guide',
        description: 'Master containerization with Docker and orchestration with Kubernetes. Build, deploy, and scale applications in production environments with CI/CD pipelines.',
        shortDescription: 'Containerize and orchestrate apps with Docker and K8s',
        instructor: instructor._id,
        category: categories[3]._id,
        price: 64.99,
        discountPrice: 44.99,
        level: 'advanced',
        requirements: ['Basic Linux command line', 'Understanding of web applications', 'A computer that supports virtualization'],
        learningOutcomes: ['Build and manage Docker containers', 'Write Docker Compose files', 'Deploy to Kubernetes clusters', 'Set up CI/CD pipelines'],
        tags: ['docker', 'kubernetes', 'devops', 'containers', 'ci-cd'],
        status: 'published', isPublished: true, publishedAt: new Date(),
      },
      [
        {
          title: 'Docker Fundamentals', description: 'Core Docker concepts', order: 0, isPublished: true,
          lessons: [
            { title: 'What Are Containers?', description: 'Containers vs VMs and Docker architecture', order: 0, type: 'video', duration: 18, isPreview: true, isPublished: true, content: { videoUrl: 'https://example.com/dk1.mp4', videoProvider: 'local' } },
            { title: 'Dockerfile & Images', description: 'Building custom Docker images', order: 1, type: 'video', duration: 28, isPublished: true, content: { videoUrl: 'https://example.com/dk2.mp4', videoProvider: 'local' } },
            { title: 'Docker Compose', description: 'Multi-container applications', order: 2, type: 'video', duration: 25, isPublished: true, content: { videoUrl: 'https://example.com/dk3.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'Kubernetes Essentials', description: 'Container orchestration', order: 1, isPublished: true,
          lessons: [
            { title: 'Pods and Deployments', description: 'Core Kubernetes objects', order: 0, type: 'video', duration: 32, isPublished: true, content: { videoUrl: 'https://example.com/dk4.mp4', videoProvider: 'local' } },
            { title: 'Services and Networking', description: 'Exposing applications in K8s', order: 1, type: 'video', duration: 26, isPublished: true, content: { videoUrl: 'https://example.com/dk5.mp4', videoProvider: 'local' } },
          ],
        },
      ]
    );

    // Course 6: UI/UX Design (free)
    await createFullCourse(
      {
        title: 'UI/UX Design Fundamentals',
        description: 'Learn the principles of user interface and user experience design. Cover wireframing, prototyping, color theory, typography, and usability testing.',
        shortDescription: 'Design beautiful and usable interfaces from scratch',
        instructor: instructor2._id,
        category: categories[4]._id,
        price: 0,
        level: 'beginner',
        requirements: ['No prerequisites needed', 'A desire to learn design'],
        learningOutcomes: ['Understand core UX principles', 'Create wireframes and prototypes', 'Apply color theory and typography', 'Conduct basic usability tests'],
        tags: ['design', 'ui', 'ux', 'figma', 'wireframing'],
        status: 'published', isPublished: true, publishedAt: new Date(),
      },
      [
        {
          title: 'Design Principles', description: 'Foundations of good design', order: 0, isPublished: true,
          lessons: [
            { title: 'What is UX Design?', description: 'Introduction to user experience', order: 0, type: 'video', duration: 15, isPreview: true, isPublished: true, content: { videoUrl: 'https://example.com/ux1.mp4', videoProvider: 'local' } },
            { title: 'Visual Hierarchy', description: 'Guiding the users eye', order: 1, type: 'video', duration: 20, isPublished: true, content: { videoUrl: 'https://example.com/ux2.mp4', videoProvider: 'local' } },
          ],
        },
        {
          title: 'Wireframing & Prototyping', description: 'From idea to interactive mockup', order: 1, isPublished: true,
          lessons: [
            { title: 'Low-Fidelity Wireframes', description: 'Quick sketching techniques', order: 0, type: 'video', duration: 18, isPublished: true, content: { videoUrl: 'https://example.com/ux3.mp4', videoProvider: 'local' } },
            { title: 'Prototyping in Figma', description: 'Building interactive prototypes', order: 1, type: 'video', duration: 30, isPublished: true, content: { videoUrl: 'https://example.com/ux4.mp4', videoProvider: 'local' } },
          ],
        },
      ]
    );

    console.log('\n✅ Seed data created successfully!\n');
    console.log('📧 Test Accounts:');
    console.log('─────────────────────────────────────────');
    console.log('Admin:      admin@eduadmin.com / Admin@123');
    console.log('Instructor: instructor@eduadmin.com / Instructor@123');
    console.log('Student:    student@eduadmin.com / Student@123');
    console.log('─────────────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
