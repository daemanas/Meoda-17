const socket = io();  //Assuming socket.io is connected in your app

document.addEventListener('DOMContentLoaded', async () => {
  const balanceElement = document.querySelector('.balance-amount');
  const historyList = document.querySelector('.wallet-history ul');
  const userId = 'USER123'; //Replace with real auth id


 // load balance on page load
  const loadWallet = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/wallet/${userId}`);
      const data = await response.json();
      balanceElement.textContent = `₹${data.balance.toFixed(2)}`;
    } catch (error) {
      balanceElement.textContent = '₹0.00';
    }
  };

//load history

  const loadHistory = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/wallet/history/${userId}`);
      const history = await response.json();
      historyList.innerHTML = '';
      history.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = `${entry.type === 'add' ? '+' : '-'} ₹${entry.amount} ${entry.note} - ${entry.date}`;
        li.className = `history-item ${entry.type}`;
        historyList.appendChild(li);
      });
    } catch (error) {
      console.log("No history found");
    }
  };

  await loadWallet();
  await loadHistory();

  // Real-Time : Listen for wallet update 

  socket.on('wallet-updated', (data) => {
    if (data.userId === userId) {
      balanceElement.textContent = `₹${data.newBalance.toFixed(2)}`; //Optional :Reload history if needed
      loadHistory();
    }
  });
});
