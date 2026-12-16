'use client';
export default function ItemReferences({html}){
 return <article className="markdown" dangerouslySetInnerHTML={{__html:html}}/>;
}
