import { Exclude } from 'class-transformer';
import { Course } from '../../courses/entities/course.entity';
import { UserRole } from '../../enum/userRole.enum'; // Đổi từ 'src/enum/userRole.enum'
import { Note } from '../../note/entities/note.entity';
import {
  Column,
  Entity,
  Generated,
  ManyToMany,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';

@Entity()
export class User {
  @PrimaryColumn({ type: 'uuid' })
  @Generated('uuid')
  id: string;

  @Column()
  fullName: string;
  @Column()
  email: string;
  @Column()
  password: string;
  @Column({ type: 'enum', enum: UserRole, default: UserRole.Student })
  role: UserRole;

  @ManyToMany(() => Course, (course) => course.users)
  courses: Course[];

  @OneToMany(() => Note, (note) => note.user)
  notes: Note[];
}
