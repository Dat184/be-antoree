import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AppException } from 'src/exception/app.exception';
import { compareSync, genSaltSync, hashSync } from 'bcryptjs';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { Course } from 'src/courses/entities/course.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Course)
    private coursesRepository: Repository<Course>,
  ) {}

  async findOne(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id: id },
    });
    if (!user) {
      throw new AppException({
        message: 'User not found',
        errorCode: 'USER_NOT_FOUND',
        statusCode: HttpStatus.NOT_FOUND,
      });
    }
    const { password, ...result } = user;
    return result;
  }

  async findOneByEmail(email: string) {
    const user = await this.usersRepository.findOne({
      where: { email: email },
    });
    return user;
  }

  isValidPassword(password: string, hash: string) {
    return compareSync(password, hash);
  }

  getHashedPassword = (password: string) => {
    const salt = genSaltSync(10);
    const hash = hashSync(password, salt);
    return hash;
  };

  async register(createUserDto: CreateUserDto) {
    const { email, fullName, password } = createUserDto;
    const existUser = await this.findOneByEmail(email);

    if (existUser) {
      throw new AppException({
        message: 'User with this email already exists',
        errorCode: 'USER_ALREADY_EXISTS',
        statusCode: HttpStatus.BAD_REQUEST,
      });
    }
    const hash = await this.getHashedPassword(password);
    const allCourses = await this.coursesRepository.find();
    const newUser = this.usersRepository.create({
      email,
      fullName,
      password: hash,
      courses: allCourses, // Thêm tất cả courses vào user mới
    });
    await this.usersRepository.save(newUser);
    const { password: pwd, courses, ...result } = newUser;
    return result;
  }
}
