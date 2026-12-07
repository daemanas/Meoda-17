document.addEventListener('DOMContentLoaded', function() {
  const addFriendBtn = document.querySelector('.add-friend .btn-primary');
  const friendInput = document.querySelector('.add-friend input');
  const inviteBtns = document.querySelectorAll('.friend-card .btn-secondary');
  
  // Add Friend
  addFriendBtn.addEventListener('click', async function() {
    const friendUsername = friendInput.value.trim();
    
    if (!friendUsername) {
      alert('Please enter a username');
      return;
    }
    
    try {
      const response = await fetch('/api/friend/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ friendUsername })
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert('✅ Friend added successfully!');
        location.reload();
      } else {
        alert(`❌ ${result.message}`);
      }
    } catch (error) {
      alert('❌ Failed to add friend');
    }
  });
  
  // Invite to Game
  inviteBtns.forEach(btn => {
    btn.addEventListener('click', async function() {
      const friendCard = btn.closest('.friend-card');
      const username = friendCard.querySelector('p').textContent.split(': ')[1];
      
      try {
        const response = await fetch('/api/friend/invite', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ friendUsername: username })
        });
        
        const result = await response.json();
        
        if (result.success) {
          alert(`✅ Invitation sent to ${username}!`);
        } else {
          alert(`❌ ${result.message}`);
        }
      } catch (error) {
        alert('❌ Failed to send invitation');
      }
    });
  });
}); 