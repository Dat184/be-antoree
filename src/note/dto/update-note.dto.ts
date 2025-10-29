import { PartialType } from '@nestjs/mapped-types';
import { CreateNoteDto } from './create-note.dto';
import { IsString } from 'class-validator';

export class UpdateNoteDto {
  @IsString()
  title?: string;

  @IsString()
  content?: string;
}
