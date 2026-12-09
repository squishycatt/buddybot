const express = require('express')
const http = require('node:http')
const path = require('node:path')
const { Server } = require('socket.io')
const mineflayer = require('mineflayer')
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder')

const app = express()
const server = http.createServer(app)
const io = new Server(server)
const port = Number(process.env.PORT || 3000)
let bot = null
let followTimer = null

app.use(express.static(path.join(__dirname, '..', 'public')))
app.get('/health', (_req, res) => res.json({ ok: true, connected: Boolean(bot?.entity) }))

function log(message) { io.emit('log', String(message)) }
function stopFollow() {
  if (followTimer) clearInterval(followTimer)
  followTimer = null
  if (bot?.pathfinder) bot.pathfinder.setGoal(null)
}
function disconnect() {
  stopFollow()
  if (bot) { const old = bot; bot = null; old.quit('Controller disconnected') }
}

io.on('connection', socket => {
  socket.emit('state', { connected: Boolean(bot?.entity), username: bot?.username || '' })

  socket.on('connect-bot', cfg => {
    if (bot) return socket.emit('error-message', 'Сначала отключи уже подключённого бота.')
    const host = String(cfg?.host || '').trim()
    const username = String(cfg?.username || '').trim()
    if (!host || !username) return socket.emit('error-message', 'Укажи адрес сервера и имя Microsoft-аккаунта.')
    const portValue = Number(cfg.port || 25565)
    log(`Подключаю ${username} к ${host}:${portValue}…`)
    try {
      bot = mineflayer.createBot({ host, port: portValue, username, auth: 'microsoft', version: '1.20.1', hideErrors: false })
      bot.loadPlugin(pathfinder)
      bot.once('login', () => log(`Выполняется вход как ${username}…`))
      bot.once('inject_allowed', () => log('Клиент подключён, ожидаю появления в мире…'))
      bot.once('spawn', () => {
        bot.pathfinder.setMovements(new Movements(bot))
        log(`Бот ${bot.username} появился в мире.`)
        io.emit('state', { connected: true, username: bot.username })
      })
      bot.on('messagestr', message => log(`[чат] ${message}`))
      bot.on('kicked', reason => log(`Отключён сервером: ${JSON.stringify(reason)}`))
      bot.on('error', error => log(`Ошибка: ${error.message}`))
      bot.on('end', reason => {
        stopFollow(); bot = null
        log(`Соединение закрыто${reason ? `: ${reason}` : '.'}`)
        io.emit('state', { connected: false, username: '' })
      })
    } catch (error) {
      bot = null
      socket.emit('error-message', error.message)
    }
  })

  socket.on('disconnect-bot', disconnect)
  socket.on('action', data => {
    if (!bot?.entity) return socket.emit('error-message', 'Бот ещё не подключён.')
    const action = data?.name
    if (action === 'stop') { stopFollow(); log('Бот остановился.'); return }
    if (action === 'jump') { bot.setControlState('jump', true); setTimeout(() => bot?.setControlState('jump', false), 350); return }
    if (action === 'look') { bot.look(bot.entity.yaw + Math.PI / 2, 0, true); return }
    if (action === 'follow') {
      stopFollow()
      const targetName = String(data.target || '').trim()
      const update = () => {
        if (!bot?.entity) return
        const target = targetName ? bot.players[targetName]?.entity : Object.values(bot.players).map(p => p.entity).find(e => e && e !== bot.entity)
        if (!target) return
        const distance = bot.entity.position.distanceTo(target.position)
        if (distance > 2.5) bot.pathfinder.setGoal(new goals.GoalFollow(target, 2), true)
        else bot.pathfinder.setGoal(null)
      }
      update(); followTimer = setInterval(update, 1000)
      log(targetName ? `Следую за ${targetName}.` : 'Следую за ближайшим игроком.')
      return
    }
    if (action === 'goto') {
      stopFollow()
      const x = Number(data.x), y = Number(data.y), z = Number(data.z)
      if (![x, y, z].every(Number.isFinite)) return socket.emit('error-message', 'Координаты должны быть числами.')
      bot.pathfinder.setGoal(new goals.GoalBlock(Math.floor(x), Math.floor(y), Math.floor(z)))
      log(`Иду к ${x}, ${y}, ${z}.`)
    }
  })

  socket.on('chat', message => {
    if (!bot?.entity) return socket.emit('error-message', 'Бот ещё не подключён.')
    const text = String(message || '').trim().slice(0, 256)
    if (text) bot.chat(text)
  })
})

server.listen(port, '127.0.0.1', () => console.log(`BuddyBot controller: http://localhost:${port}`))
