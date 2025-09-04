import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, CreateDateColumn } from 'typeorm';
import { Note } from './note.entity';

@Entity('note_versions')
export class NoteVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Note, { onDelete: 'CASCADE' })
  note: Note;

  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @CreateDateColumn()
  created_at: Date;
}
