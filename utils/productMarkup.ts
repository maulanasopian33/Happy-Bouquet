// Kontrak CR-0016. Digunakan oleh pratinjau admin dan HTML publik.
export type Listing = {
  id:string|number; name:string; sku?:string; description:string; price:number; category?:string
  images:string[]; url:string; origin:string; brand:string; stock:number; preorder:boolean
  rating?:number; reviewCount?:number
  sizes?:{ id:string; name:string; stock:number; sku:string; image?:string; price:number }[]
  shipping?: { cost:number; region:string; days:number }
  returns?: { days:number; url:string }
}
export function productMarkup(p:Listing) {
  const identity=p.origin+'/#product-'+p.id
  const common={
    name:p.name,description:p.description,category:p.category || undefined,
    image:p.images.length>1 ? p.images : p.images[0],
    brand:{'@type':'Brand',name:p.brand},
    aggregateRating:p.reviewCount && p.rating ? {
      '@type':'AggregateRating',ratingValue:String(p.rating),reviewCount:String(p.reviewCount),bestRating:'5',worstRating:'1',
    } : undefined,
  }
  const offer=(price:number,stock:number,url:string)=>({
    '@type':'Offer',url,priceCurrency:'IDR',price,itemCondition:'https://schema.org/NewCondition',
    availability:'https://schema.org/'+(!stock?'OutOfStock':p.preorder?'PreOrder':'InStock'),
    seller:{'@id':p.origin+'/#organization','@type':'Florist',name:p.brand},
    shippingDetails:p.shipping ? {
      '@type':'OfferShippingDetails',
      shippingRate:{'@type':'MonetaryAmount',value:p.shipping.cost,currency:'IDR'},
      shippingDestination:{'@type':'DefinedRegion',addressCountry:'ID',addressRegion:p.shipping.region},
      deliveryTime:{'@type':'ShippingDeliveryTime',transitTime:{'@type':'QuantitativeValue',minValue:0,maxValue:p.shipping.days,unitCode:'DAY'}},
    } : undefined,
    hasMerchantReturnPolicy:p.returns ? {
      '@type':'MerchantReturnPolicy',applicableCountry:'ID',merchantReturnLink:p.returns.url,
      returnPolicyCategory:'https://schema.org/MerchantReturnFiniteReturnWindow',merchantReturnDays:p.returns.days,
    } : undefined,
  })
  const root={'@context':'https://schema.org','@id':identity,...common}
  if (!p.sizes?.length) return {...root,'@type':'Product',sku:p.sku || String(p.id),offers:offer(p.price,p.stock,p.url)}
  return {...root,'@type':'ProductGroup',productGroupID:p.sku || String(p.id),variesBy:['https://schema.org/size'],
    hasVariant:p.sizes.map(s=>{
      const url=p.url+'?size='+encodeURIComponent(s.id)
      return {'@type':'Product','@id':identity+'-'+encodeURIComponent(s.id),name:p.name+' · '+s.name,
        sku:s.sku,size:s.name,image:s.image || common.image,url,offers:offer(s.price,s.stock,url)}
    })}
}
