import React from 'react';

export default function UsersSection({ apiBase, users, onReload, notify }) {
  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Remove user "${name}"?`)) return;
    try {
      const res = await fetch(`${apiBase}/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('User removed successfully');
        onReload();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="sg-page-head">
        <h1>Registered Users ({users.length})</h1>
        <button className="sg-btn-outline" onClick={onReload}>
          ↻ Refresh Users
        </button>
      </div>

      <div className="sg-card-box">
        <div className="sg-card-head">
          <h3>Customer Account List</h3>
        </div>
        <table className="sg-table">
          <thead>
            <tr>
              <th>#</th>
              <th>NAME</th>
              <th>EMAIL</th>
              <th>CART ITEMS</th>
              <th>JOINED DATE</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  No registered users found yet.
                </td>
              </tr>
            ) : (
              users.map((u, idx) => (
                <tr key={u._id}>
                  <td>{idx + 1}</td>
                  <td>
                    <strong>{u.name}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>{Array.isArray(u.cart) ? u.cart.length : 0} item(s)</td>
                  <td>
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'N/A'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="sg-btn-outline"
                      onClick={() => handleDeleteUser(u._id, u.name)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}