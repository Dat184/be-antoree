import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { Like, Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { Course } from 'src/courses/entities/course.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Note } from './entities/note.entity';
import { UsersService } from 'src/users/users.service';
import { CoursesService } from 'src/courses/courses.service';
import aqp from 'api-query-params';
import { IUser } from 'src/users/user.interface';
import { AppException } from 'src/exception/app.exception';

@Injectable()
export class NoteService {
  constructor(
    private coursesService: CoursesService,
    private usersService: UsersService,
    @InjectRepository(Note)
    private notesRepository: Repository<Note>,
  ) {}
  async create(createNoteDto: CreateNoteDto, user: IUser) {
    const userId = user.id;
    const { title, content, courseId } = createNoteDto;
    const existingCourse = await this.coursesService.findOne(courseId);
    const existingUser = await this.usersService.findOne(userId);
    const newNote = this.notesRepository.create({
      title,
      content,
      course: existingCourse,
      user: existingUser,
    });
    return this.notesRepository.save(newNote);
  }

  async findAllByCourse(
    currentPage: number,
    limit: number,
    qs: string,
    courseId: string,
    user: IUser,
  ) {
    const userId = user.id;
    const { filter, sort } = aqp(qs);
    delete filter.current;
    delete filter.pageSize;

    let offset = (+currentPage - 1) * +limit;
    let defaultLimit = +limit ? +limit : 10;

    

    const whereCondition: any = {
      course: { id: courseId },
      user: { id: userId },
    };

    if (filter.title) {
      whereCondition.title = Like(`%${filter.title}%`);
      delete filter.title;
    }

    const [result, totalItems] = await this.notesRepository.findAndCount({
      where: {
        ...filter,
        ...whereCondition,
      },
      skip: offset,
      take: defaultLimit,
      order: sort as any,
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

  findOne(id: string) {
    const note = this.notesRepository.findOneById(id);
    if (!note) {
      throw new AppException({
        message: 'Note not found',
        errorCode: 'NOTE_NOT_FOUND',
        statusCode: HttpStatus.NOT_FOUND,
      });
    }
    return note;
  }

  async update(id: string, updateNoteDto: UpdateNoteDto) {
    const { title, content } = updateNoteDto;
    const note = await this.findOne(id);
    if (!note) {
      throw new AppException({
        message: 'Note not found',
        errorCode: 'NOTE_NOT_FOUND',
        statusCode: HttpStatus.NOT_FOUND,
      });
    }
    return this.notesRepository.update(id, {
      title,
      content,
    });
  }

  remove(id: string) {
    return this.notesRepository.delete(id);
  }
}
