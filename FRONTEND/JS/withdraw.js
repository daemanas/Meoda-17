document.addEventListener('DOMContentLoaded', function() {
  const form = document.querySelector('.withdraw-card form');
  
  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const amount = parseInt(document.getElementById('amount').value);
    const upi = document.getElementById('upi').value;
    
    if (!amount || !upi) {
      alert('Please fill in all fields');
      return;
    }
    
    try {
      const response = await fetch('/api/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ amount, upi })
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert('✅ Withdrawal request submitted successfully!');
        window.location.href = 'wallet.html';
      } else {
        alert(`❌ ${result.message}`);
      }
    } catch (error) {
      alert('❌ Something went wrong. Please try again.');
    }
  });
}); 