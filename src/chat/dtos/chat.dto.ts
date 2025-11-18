import { IsString, IsNotEmpty, IsBoolean } from 'class-validator';

export class JoinChatDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  username: string;
}

export class SendMessageDto {
  @IsString()
  @IsNotEmpty()
  message: string;
}

export class SendPrivateMessageDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  recipientId: string;
}

export class TypingDto {
  @IsBoolean()
  isTyping: boolean;
}

export class PrivateTypingDto {
  @IsString()
  @IsNotEmpty()
  recipientId: string;

  @IsBoolean()
  isTyping: boolean;
}