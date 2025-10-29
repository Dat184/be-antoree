import { DataSource } from 'typeorm';
import dataSource from '../../../typeorm.config';
import { Course } from '../../courses/entities/course.entity';
import { User } from '../../users/entities/user.entity';
import { genSaltSync, hashSync } from 'bcryptjs';

async function seed() {
  try {
    await dataSource.initialize();
    console.log('Data Source initialized');

    const courseRepository = dataSource.getRepository(Course);
    const userRepository = dataSource.getRepository(User);

    // Seed Courses
    console.log('Seeding courses...');
    const courses = [
      { title: 'NestJS Basics', description: 'Learn NestJS from scratch' },
      {
        title: 'TypeORM Advanced',
        description: 'Master TypeORM and database relations',
      },
      {
        title: 'React Fundamentals',
        description: 'Build modern web applications with React',
      },
    ];

    const createdCourses = [];
    for (const courseData of courses) {
      const existingCourse = await courseRepository.findOne({
        where: { title: courseData.title },
      });
      if (!existingCourse) {
        const course = courseRepository.create(courseData);
        const savedCourse = await courseRepository.save(course);
        createdCourses.push(savedCourse);
        console.log(`✓ Created course: ${courseData.title}`);
      } else {
        createdCourses.push(existingCourse);
        console.log(`○ Course already exists: ${courseData.title}`);
      }
    }

    // Seed Users
    console.log('\nSeeding users...');
    const salt = genSaltSync(10);
    const hashedPassword = hashSync('123456', salt);

    const allCourses = await courseRepository.find();

    const users = [
      {
        email: 'admin@test.com',
        fullName: 'Admin User',
        password: hashedPassword,
        courses: allCourses,
      },
      {
        email: 'user@test.com',
        fullName: 'Test User',
        password: hashedPassword,
        courses: allCourses,
      },
      {
        email: 'student@test.com',
        fullName: 'Student User',
        password: hashedPassword,
        courses: allCourses,
      },
    ];

    for (const userData of users) {
      const existingUser = await userRepository.findOne({
        where: { email: userData.email },
      });
      if (!existingUser) {
        const user = userRepository.create(userData);
        await userRepository.save(user);
        console.log(`✓ Created user: ${userData.email}`);
      } else {
        console.log(`○ User already exists: ${userData.email}`);
      }
    }

    console.log('\n✅ Seeding completed successfully!');
    await dataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    await dataSource.destroy();
    process.exit(1);
  }
}

seed();
