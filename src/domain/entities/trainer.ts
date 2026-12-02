import { randomUUID } from 'crypto';

// Papéis de acesso (RBAC)
export type TrainerRole = 'TRAINER' | 'GYM_LEADER';

export interface TrainerProps {
  id?: string;
  name: string;
  email: string;
  city: string;
  passwordHash: string;
  role?: TrainerRole;
}

export class Trainer {
  private props: Required<TrainerProps>;

  constructor(props: TrainerProps) {
    this.props = {
      ...props,
      id: props.id ?? randomUUID(),
      role: props.role ?? 'TRAINER',
    };
  }

  get id() {
    return this.props.id;
  }

  get name() {
    return this.props.name;
  }

  get email() {
    return this.props.email;
  }

  get city() {
    return this.props.city;
  }

  get passwordHash() {
    return this.props.passwordHash;
  }

  get role() {
    return this.props.role;
  }
}
