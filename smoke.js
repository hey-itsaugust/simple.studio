// Run only on a local test page. Real downloads are intercepted in memory.
ready.then(async () => {
  const out = document.createElement('pre')
  document.body.prepend(out)
  function log(t) {
    out.textContent += t + '\n'
  }
  function assert(x, msg) {
    if (!x) throw Error(msg)
    log('PASS ' + msg)
  }
  try {
    await Promise.all(templates.map(photo))
    assert(templates.length === 16, '16 scene assets')
    const testFile = async (name) =>
      new File([await (await fetch(name + '.jpg')).blob()], name + '.jpg', {
        type: 'image/jpeg',
      })
    await replace([await testFile('cards')])
    await addDesigns([await testFile('tee')])
    const m = templates[0]
    await openEditor(m)
    $('addText').click()
    $('letter').value = 'Original campaign'
    $('letter').dispatchEvent(new Event('input'))
    $('undo').click()
    $('redo').click()
    assert(layerNow().text === 'Original campaign', 'undo and redo text')
    $('editor').close()
    m.copy.value = 'Edited copy'
    m.copy.dispatchEvent(new Event('input'))
    const one = await renderFile(m, m.o, base, 'PNG')
    const image = await createImageBitmap(one)
    assert(image.width === 4096 && image.height === 3072, '4096 x 3072 PNG')
    image.close()
    let results
    save = (blob) => {
      results = blob
    }
    $('batchType').value = 'JPEG'
    $('batchRatio').value = '0.8'
    await $('batch').onclick()
    const files = fflate.unzipSync(new Uint8Array(await results.arrayBuffer()))
    const names = Object.keys(files).filter((n) => n.endsWith('.jpg'))
    assert(names.length === 6, '2 designs x 3 scenes in ZIP')
    const copyText = fflate.strFromU8(files['captions.txt'])
    assert(
      copyText.includes('Edited copy') &&
        names.every((n) => copyText.includes(n)),
      'captions and filenames',
    )
    for (const name of names) {
      const b = await createImageBitmap(
        new Blob([files[name]], { type: 'image/jpeg' }),
      )
      if (b.height !== 4096 || b.width !== 3277) throw Error(name)
      b.close()
    }
    assert(true, 'all six 4:5 JPEGs decode at 3277 x 4096')
  } catch (e) {
    log('FAIL ' + e.message)
  }
})
