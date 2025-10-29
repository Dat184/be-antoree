import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Course } from './entities/course.entity';
import { Repository } from 'typeorm';
import aqp from 'api-query-params';
import { AppException } from 'src/exception/app.exception';
import { User } from 'src/users/entities/user.entity';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private coursesRepository: Repository<Course>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createCourseDto: CreateCourseDto) {
    const { title, description } = createCourseDto;

    const newCourse = this.coursesRepository.create({
      title,
      description,
    });

    await this.coursesRepository.save(newCourse);
    return newCourse;
  }

  async findAll(currentPage: number, limit: number, qs: string) {
    const { filter, sort, population } = aqp(qs);
    delete filter.current;
    delete filter.pageSize;

    let offset = (+currentPage - 1) * +limit;
    let defaultLimit = +limit ? +limit : 10;
    // const totalItems = (await this.coursesRepository.find(filter)).length;

    // const result = await this.coursesRepository
    //   .find(filter)
    //   .skip(offset)
    //   .limit(defaultLimit)
    //   .sort(sort as any)
    //   .populate(population)
    //   .exec();

    const [result, totalItems] = await this.coursesRepository.findAndCount({
      where: filter,
      skip: offset,
      take: defaultLimit,
      order: sort as any,
      relations: ['users'],
    });

    const totalPages = Math.ceil(totalItems / defaultLimit);

    return {
      meta: {
        current: currentPage, //trang hiện tại
        pageSize: limit, //số lượng bản ghi đã lấy
        pages: totalPages, //tổng số trang với điều kiện query
        total: totalItems, // tổng số phần tử (số bản ghi)
      },
      result, //kết quả query
    };
  }

  async findOne(id: string) {
    const course = await this.coursesRepository.findOneBy({ id: id });
    if (!course) {
      throw new AppException({
        message: 'Course not found',
        errorCode: 'COURSE_NOT_FOUND',
        statusCode: HttpStatus.NOT_FOUND,
      });
    }
    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto) {
    const course = await this.coursesRepository.findOneBy({ id: id });
    if (!course) {
      throw new AppException({
        message: 'Course not found',
        errorCode: 'COURSE_NOT_FOUND',
        statusCode: HttpStatus.NOT_FOUND,
      });
    }
    const updatedCourse = Object.assign(course, updateCourseDto);
    await this.coursesRepository.save(updatedCourse);
    return updatedCourse;
  }

  async addUsersToCourse(id: string, userIds: string[]) {
    const course = await this.coursesRepository.findOne({
      where: { id },
      relations: ['users'],
    });

    if (!course) {
      throw new AppException({
        message: 'Course not found',
        errorCode: 'COURSE_NOT_FOUND',
        statusCode: HttpStatus.NOT_FOUND,
      });
    }

    const users = await this.usersRepository.findByIds(userIds);

    if (users.length !== userIds.length) {
      throw new AppException({
        message: 'Some users not found',
        errorCode: 'USERS_NOT_FOUND',
        statusCode: HttpStatus.NOT_FOUND,
      });
    }

    // Thêm users mới vào danh sách users hiện tại (tránh duplicate)
    const existingUserIds = course.users.map((u) => u.id);
    const newUsers = users.filter((u) => !existingUserIds.includes(u.id));

    course.users = [...course.users, ...newUsers];
    await this.coursesRepository.save(course);

    return course;
  }

  remove(id: string) {
    return this.coursesRepository.delete(id);
  }
}
