import { User } from '../../domain/entities/User.js';
import { UserResponseDTO } from '../../domain/dtos/responses/ReadUserDTO.js';
import { Email } from '../../domain/entities/value_objects/email.vo.js';

export function toUserResponse (user: User): UserResponseDTO {

  return {
    id: user.id,
    name: user.props.name,
    email: user.props.email.valor,
    contato: user.props.contato,
    role: user.props.role,
    isAtivo: user.props.isAtivo,
  };

}