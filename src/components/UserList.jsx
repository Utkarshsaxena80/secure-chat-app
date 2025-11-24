import { useEffect, useState } from 'react';
import styles from './UserList.module.css';

function UserList({ contract, selectedUser, onUserSelect }) {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!contract) return;

    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const allUsers = await contract.getAllUsers();

        const userList = await Promise.all(
          allUsers.map(async (address) => {
            const username = await contract.usernames(address);
            return { address, username };
          })
        );

        setUsers(userList);
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
    const interval = setInterval(fetchUsers, 10000);
    return () => clearInterval(interval);
  }, [contract]);

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Users</h2>
      {isLoading && users.length === 0 ? (
        <p className={styles.loading}>Loading...</p>
      ) : users.length === 0 ? (
        <p className={styles.empty}>No users registered yet</p>
      ) : (
        <div className={styles.list}>
          {users.map((user) => (
            <button
              key={user.address}
              className={`${styles.userItem} ${
                selectedUser?.address === user.address ? styles.selected : ''
              }`}
              onClick={() => onUserSelect(user)}
            >
              <div className={styles.userInfo}>
                <div className={styles.username}>{user.username}</div>
                <div className={styles.address}>{user.address.substring(0, 10)}...</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserList;
