'use strict'

var Negotiator = require('..')

var RUN_MS = 500
var WARMUP_MS = 100

var accept = 'text/plain, application/json;q=0.5, text/html, text/xml, text/yaml, text/javascript, text/csv, text/css, text/rtf, text/markdown, application/octet-stream;q=0.2, */*;q=0.1'
var acceptCharset = 'UTF-8;q=0.9, ISO-8859-1;q=0.8, UTF-16;q=0.7, KOI8-R;q=0.6, windows-1251;q=0.5, US-ASCII;q=0.4'
var acceptEncoding = 'br;q=1, gzip;q=0.9, deflate;q=0.8, compress;q=0.1, identity;q=0.5, *;q=0.01'
var acceptLanguage = 'en-CA, en;q=0.9, en-GB;q=0.8, en-US;q=0.7, fr;q=0.6, pt-BR;q=0.5, th;q=0.4, zh-CN;q=0.3'

var charsets = ['UTF-8', 'ISO-8859-1', 'UTF-16', 'KOI8-R', 'windows-1251', 'US-ASCII']
var encodings = ['gzip', 'br', 'deflate', 'identity', 'compress']
var languages = ['en-US', 'en-GB', 'en-CA', 'fr', 'pt-BR', 'th', 'zh-CN', 'es']
var mediaTypes = ['text/plain', 'text/html', 'text/xml', 'text/yaml', 'text/javascript', 'text/csv', 'text/css', 'text/rtf', 'text/markdown', 'application/json', 'application/octet-stream']

var acceptRequest = createRequest({accept: accept})
var charsetRequest = createRequest({'accept-charset': acceptCharset})
var encodingRequest = createRequest({'accept-encoding': acceptEncoding})
var languageRequest = createRequest({'accept-language': acceptLanguage})
var preparedMediaTypes = Negotiator.prepareMediaTypes(mediaTypes)

run([
  {
    name: 'Accept mediaTypes()',
    fn: function () {
      new Negotiator(acceptRequest).mediaTypes()
    }
  },
  {
    name: 'Accept mediaTypes(available)',
    fn: function () {
      new Negotiator(acceptRequest).mediaTypes(mediaTypes)
    }
  },
  {
    name: 'Accept mediaTypes(prepared)',
    fn: function () {
      new Negotiator(acceptRequest).mediaTypes(preparedMediaTypes)
    }
  },
  {
    name: 'Accept-Charset charsets()',
    fn: function () {
      new Negotiator(charsetRequest).charsets()
    }
  },
  {
    name: 'Accept-Charset charsets(available)',
    fn: function () {
      new Negotiator(charsetRequest).charsets(charsets)
    }
  },
  {
    name: 'Accept-Encoding encodings()',
    fn: function () {
      new Negotiator(encodingRequest).encodings()
    }
  },
  {
    name: 'Accept-Encoding encodings(available)',
    fn: function () {
      new Negotiator(encodingRequest).encodings(encodings)
    }
  },
  {
    name: 'Accept-Language languages()',
    fn: function () {
      new Negotiator(languageRequest).languages()
    }
  },
  {
    name: 'Accept-Language languages(available)',
    fn: function () {
      new Negotiator(languageRequest).languages(languages)
    }
  }
])

function bench(fn) {
  var end = now() + WARMUP_MS

  while (now() < end) {
    fn()
  }

  var count = 0
  var start = now()

  end = start + RUN_MS

  while (now() < end) {
    fn()
    count++
  }

  var elapsed = now() - start

  return {
    count: count,
    hz: count / elapsed * 1000,
    ms: elapsed / count
  }
}

function createRequest(headers) {
  return {
    headers: headers
  }
}

function format(name, result) {
  return pad(name, 44) +
    pad(formatNumber(result.hz.toFixed(0)), 14) +
    pad(result.ms.toFixed(6), 12) +
    pad(formatNumber(result.count), 12)
}

function formatNumber(number) {
  return String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function now() {
  return Number(process.hrtime.bigint()) / 1e6
}

function pad(value, width) {
  var string = String(value)

  while (string.length < width) {
    string += ' '
  }

  return string
}

function run(cases) {
  console.log('Node.js ' + process.version)
  console.log(pad('case', 44) + pad('ops/sec', 14) + pad('ms/op', 12) + pad('iterations', 12))

  for (var i = 0; i < cases.length; i++) {
    console.log(format(cases[i].name, bench(cases[i].fn)))
  }
}
