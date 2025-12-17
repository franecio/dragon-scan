const http = require('http')
const fs = require('fs')
const path = require('path')

const port = process.env.PORT || 8080
const root = process.cwd()

function contentType(file){
  const ext = path.extname(file).toLowerCase()
  const map = {
    '.html':'text/html', '.css':'text/css', '.js':'application/javascript',
    '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.gif':'image/gif',
    '.svg':'image/svg+xml', '.json':'application/json'
  }
  return map[ext] || 'application/octet-stream'
}

const server = http.createServer((req,res)=>{
  try{
    let reqPath = decodeURIComponent(req.url.split('?')[0])
    if(reqPath === '/' ) reqPath = '/index.html'
    const filePath = path.join(root, reqPath)
    if(!filePath.startsWith(root)){
      res.statusCode = 400; res.end('Invalid request'); return
    }
    fs.stat(filePath, (err, stats)=>{
      if(err){ res.statusCode = 404; res.end('Not found'); return }
      if(stats.isDirectory()){
        res.statusCode = 302; res.setHeader('Location', reqPath + '/index.html'); res.end(); return
      }
      const ct = contentType(filePath)
      res.setHeader('Content-Type', ct)
      const stream = fs.createReadStream(filePath)
      stream.pipe(res)
      stream.on('error', ()=>{ res.statusCode = 500; res.end('Error') })
    })
  }catch(e){ res.statusCode = 500; res.end('Server error') }
})

server.listen(port, ()=>{
  console.log(`Server running at http://localhost:${port}/`)
})
