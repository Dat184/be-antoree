import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Res,
} from '@nestjs/common';
import { NoteService } from './note.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { ResponseMessage, User } from 'src/decorator/customize';
import { IUser } from 'src/users/user.interface';

@Controller('note')
export class NoteController {
  constructor(private readonly noteService: NoteService) {}

  @Post()
  @ResponseMessage('Note created successfully')
  create(@Body() createNoteDto: CreateNoteDto, @User() user: IUser) {
    return this.noteService.create(createNoteDto, user);
  }

  @Get('/course/:courseId')
  @ResponseMessage('Notes fetched successfully')
  findAllByCourse(
    @Query('current') currentPage: string,
    @Query('pageSize') limit: string,
    @Query() qs: string,
    @Param('courseId') courseId: string,
    @User() user: IUser,
  ) {
    return this.noteService.findAllByCourse(
      +currentPage,
      +limit,
      qs,
      courseId,
      user,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.noteService.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Note updated successfully')
  update(@Param('id') id: string, @Body() updateNoteDto: UpdateNoteDto) {
    return this.noteService.update(id, updateNoteDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.noteService.remove(id);
  }
}
