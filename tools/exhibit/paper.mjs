// This file is loaded only for a visitor-selected document. Use bytes, never third-party URLs.
import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist/build/pdf.mjs';
const source=document.querySelector('meta[name=exhibit-modules]').content.split(' ').find(s=>s.includes('/worker.js?'));
GlobalWorkerOptions.workerSrc=new URL(source,location.href).href;
openLocalPDF=data=>getDocument({data:new Uint8Array(data),isEvalSupported:false,enableXfa:false,
 disableRange:true,disableStream:true,disableAutoFetch:true,useWasm:false,disableFontFace:false,useSystemFonts:true,
 isImageDecoderSupported:false, maxImageSize:44*1024*1024,stopAtErrors:false});
