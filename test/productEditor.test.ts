import { expect,it } from 'vitest'
import { mapProduct } from '../composables/useProducts'
import { initialPrice,selectedSize,optionsFor } from '../utils/productOptions'
import { productMarkup } from '../utils/productMarkup'
import { cartProblem } from '../utils/checkout'

const origin='https://example.org'
const p=mapProduct({id:5,name:'Kado',price:'70000',stock:3,variants:{
  individual:true,kind:'package',sizes:[
    {id:'s',sku:'HB-S',name:'Kecil',stock:0},
    {id:'m',sku:'HB-M',name:'Besar',stock:3,priceModifier:20000,photo_url:'public/uploads/besar.jpg'}],
  addons:[{active:false,id:'x',name:'Vas',price:2000}]},
  rating:4.5,review_count:2,image_alts:{'public/uploads/besar.jpg':'Kado besar'}},origin+'/api')
it('menyamakan foto, pilihan awal, harga dan ulasan dengan katalog',()=>{
  expect(selectedSize(p)?.image).toBe(origin+'/public/uploads/besar.jpg')
  expect(p.imageAlts?.[selectedSize(p)!.image!]).toBe('Kado besar')
  expect(initialPrice(p)).toBe(90000)
  expect(selectedSize(p,'s')?.stock).toBe(0)
  expect(optionsFor(p).addons).toEqual([])
  expect(p.rating).toBe(4.5)
})
it('memeriksa stok per ukuran di antara beberapa baris keranjang',()=>{
  const item={id:p.id,name:p.name,image:'',quantity:1,optionIds:{size:'s'},price:p.price,variants:{'Pilihan paket':'Kecil'}}
  expect(cartProblem([item],[p])).toContain('Stok')
  const large={...item,optionIds:{size:'m'},variants:{'Pilihan paket':'Besar'},price:90000}
  expect(cartProblem([large],[p])).toBe('')
  expect(cartProblem([large,{...large,greeting:'B',quantity:2}],[{...p,stock:5,variants:{...p.variants,sizes:p.variants!.sizes!.map(s=>({...s,stock:2}))}}])).toContain('Stok')
})
it('menyertakan penawaran dan URL tiap SKU tanpa membuat kebijakan yang belum dikonfirmasi',()=>{
  const url=origin+'/products/kado'
  const result=productMarkup({...p,origin,url,brand:'Toko',preorder:false,sizes:[
    {id:'s',sku:'HB-S',name:'Kecil',stock:0,price:70000},{id:'m',sku:'HB-M',name:'Besar',stock:3,price:90000}]})
  expect(result).toMatchObject({'@type':'ProductGroup',hasVariant:[
    {offers:{price:70000,url:url+'?size=s',availability:'https://schema.org/OutOfStock'}},
    {offers:{price:90000,url:url+'?size=m',availability:'https://schema.org/InStock'}}]})
  expect(JSON.stringify(result)).not.toContain('shippingDetails')
})
