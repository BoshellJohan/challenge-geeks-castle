import { FirestoreUserRepository } from './firestore-user.repository';

function createFirestoreStub() {
  const docRef = {
    id: 'generated-id',
    set: jest.fn().mockResolvedValue(undefined),
    update: jest.fn().mockResolvedValue(undefined),
    get: jest.fn(),
  };
  const query = { get: jest.fn() };
  const collection = {
    doc: jest.fn().mockReturnValue(docRef),
    get: jest.fn(),
    where: jest
      .fn()
      .mockReturnValue({ limit: jest.fn().mockReturnValue(query) }),
  };
  const firestore = { collection: jest.fn().mockReturnValue(collection) };
  return { firestore, collection, docRef, query };
}

describe('FirestoreUserRepository', () => {
  it('creates a user with a Firestore auto-generated id', async () => {
    const { firestore, collection, docRef } = createFirestoreStub();
    const repository = new FirestoreUserRepository(firestore as never);

    const user = await repository.create({
      username: 'johan',
      email: 'johan@test.com',
      password: null,
    });

    expect(firestore.collection).toHaveBeenCalledWith('users');
    expect(collection.doc).toHaveBeenCalledWith();
    expect(docRef.set).toHaveBeenCalledWith({
      username: 'johan',
      email: 'johan@test.com',
      password: null,
    });
    expect(user).toMatchObject({
      id: 'generated-id',
      username: 'johan',
      email: 'johan@test.com',
      password: null,
    });
  });

  it('updates only the password field', async () => {
    const { firestore, docRef } = createFirestoreStub();
    const repository = new FirestoreUserRepository(firestore as never);

    await repository.updatePassword('user-1', 'new-hash');

    expect(docRef.update).toHaveBeenCalledWith({ password: 'new-hash' });
  });

  it('returns null when the document does not exist', async () => {
    const { firestore, docRef } = createFirestoreStub();
    docRef.get.mockResolvedValue({ exists: false });
    const repository = new FirestoreUserRepository(firestore as never);

    await expect(repository.findById('missing')).resolves.toBeNull();
  });

  it('maps a document snapshot to a User', async () => {
    const { firestore, docRef } = createFirestoreStub();
    docRef.get.mockResolvedValue({
      exists: true,
      id: 'user-1',
      data: () => ({
        username: 'johan',
        email: 'johan@test.com',
        password: 'hash',
      }),
    });
    const repository = new FirestoreUserRepository(firestore as never);

    const user = await repository.findById('user-1');

    expect(user).toMatchObject({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
      password: 'hash',
    });
  });

  it('lists all users in the collection', async () => {
    const { firestore, collection } = createFirestoreStub();
    collection.get.mockResolvedValue({
      docs: [
        {
          id: 'user-1',
          data: () => ({
            username: 'johan',
            email: 'johan@test.com',
            password: 'hash',
          }),
        },
      ],
    });
    const repository = new FirestoreUserRepository(firestore as never);

    const users = await repository.findAll();

    expect(users).toHaveLength(1);
    expect(users[0]).toMatchObject({ id: 'user-1', username: 'johan' });
  });

  it('finds a user by email using a filtered query', async () => {
    const { firestore, collection, query } = createFirestoreStub();
    query.get.mockResolvedValue({
      empty: false,
      docs: [
        {
          id: 'user-1',
          data: () => ({
            username: 'johan',
            email: 'johan@test.com',
            password: 'hash',
          }),
        },
      ],
    });
    const repository = new FirestoreUserRepository(firestore as never);

    const user = await repository.findByEmail('johan@test.com');

    expect(collection.where).toHaveBeenCalledWith(
      'email',
      '==',
      'johan@test.com',
    );
    expect(user).toMatchObject({ id: 'user-1', email: 'johan@test.com' });
  });

  it('returns null when no user has the given email', async () => {
    const { firestore, query } = createFirestoreStub();
    query.get.mockResolvedValue({ empty: true, docs: [] });
    const repository = new FirestoreUserRepository(firestore as never);

    await expect(repository.findByEmail('nadie@test.com')).resolves.toBeNull();
  });
});
