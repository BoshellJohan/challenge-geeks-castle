import { Inject, Injectable } from '@nestjs/common';
import { Firestore } from 'firebase-admin/firestore';
import { User } from '../../domain/entities/user.entity';
import { UserRepository } from '../../domain/repositories/user.repository';
import { FIRESTORE } from '../firebase/firebase.module';

const USERS_COLLECTION = 'users';

interface UserDocument {
  username: string;
  email: string;
  password: string | null;
}

@Injectable()
export class FirestoreUserRepository implements UserRepository {
  constructor(@Inject(FIRESTORE) private readonly firestore: Firestore) {}

  private collection() {
    return this.firestore.collection(USERS_COLLECTION);
  }

  async create(data: {
    username: string;
    email: string;
    password: string | null;
  }): Promise<User> {
    const docRef = this.collection().doc();
    await docRef.set({
      username: data.username,
      email: data.email,
      password: data.password,
    });
    return new User(docRef.id, data.username, data.email, data.password);
  }

  async updatePassword(id: string, password: string): Promise<void> {
    await this.collection().doc(id).update({ password });
  }

  async findById(id: string): Promise<User | null> {
    const snapshot = await this.collection().doc(id).get();
    if (!snapshot.exists) {
      return null;
    }
    const data = snapshot.data() as UserDocument;
    return new User(snapshot.id, data.username, data.email, data.password);
  }

  async findByEmail(email: string): Promise<User | null> {
    const snapshot = await this.collection()
      .where('email', '==', email)
      .limit(1)
      .get();
    if (snapshot.empty) {
      return null;
    }
    const doc = snapshot.docs[0];
    const data = doc.data() as UserDocument;
    return new User(doc.id, data.username, data.email, data.password);
  }

  async findAll(): Promise<User[]> {
    const snapshot = await this.collection().get();
    return snapshot.docs.map((doc) => {
      const data = doc.data() as UserDocument;
      return new User(doc.id, data.username, data.email, data.password);
    });
  }
}
