const socket = io()
const $ = id => document.getElementById(id)
const log = message => {
  const line = document.createElement('div')
  line.textContent = `${new Date().toLocaleTimeString()}  ${message}`
  $('log').prepend(line)
}
socket.on('log', log)
socket.on('error-message', message => log(`⚠ ${message}`))
socket.on('state', state => {
  $('status').textContent = state.connected ? `В игре: ${state.username}` : 'Не подключён'
  $('status').classList.toggle('on', state.connected)
})
$('connect').onclick = () => socket.emit('connect-bot', { host: $('host').value, port: $('port').value, username: $('username').value })
$('disconnect').onclick = () => socket.emit('disconnect-bot')
document.querySelectorAll('[data-action]').forEach(button => button.onclick = () => {
  const name = button.dataset.action
  socket.emit('action', { name, target: $('target').value })
})
$('goto').onclick = () => socket.emit('action', { name: 'goto', x: $('x').value, y: $('y').value, z: $('z').value })
$('chatForm').onsubmit = event => {
  event.preventDefault()
  socket.emit('chat', $('chat').value)
  $('chat').value = ''
}
log('Пульт готов. Подключи бота к доступному серверу.')
