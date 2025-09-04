import { IsArray, IsBoolean, IsDateString, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateNoteDto {
  @IsString() @MinLength(1) title: string;
  @IsString() content: string;
  @IsOptional() @IsArray() tags?: string[];
  @IsOptional() @IsBoolean() is_favorite?: boolean;
  @IsOptional() @IsDateString() remind_at?: string;
}

export class UpdateNoteDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() content?: string;
  @IsOptional() @IsArray() tags?: string[];
  @IsOptional() @IsBoolean() is_favorite?: boolean;
  @IsOptional() @IsDateString() remind_at?: string | null;
}
