import { NextResponse } from "next/server";
import { productBySlug } from "@/lib/products";
import { createAdminClient } from "@/lib/supabase/admin";
import { razorpay } from "@/lib/razorpay";

export async function POST(request:Request){
  try{
    const {productSlug,mobile,dateOfBirth,reportData}=await request.json(); const product=productBySlug(productSlug);
    if(!product)return NextResponse.json({error:"Unknown report product."},{status:400}); const cleanMobile=String(mobile).replace(/\D/g,"");
    if(!/^\d{10}$/.test(cleanMobile)||!dateOfBirth||!reportData)return NextResponse.json({error:"A valid mobile number, date of birth, and report are required."},{status:400});
    const db=createAdminClient(); const {data:report,error:reportError}=await db.from("numerology_reports").insert({mobile_number:cleanMobile,date_of_birth:dateOfBirth,driver_number:reportData.driver,conductor_number:reportData.conductor,mobile_total:reportData.mobileTotal,score:reportData.score,report_data:reportData}).select("id").single(); if(reportError)throw reportError;
    const price=product.price;
    if(price===0){const {error}=await db.from("report_access").insert({report_id:report.id,product_slug:product.slug,access_status:"granted"});if(error)throw error;return NextResponse.json({free:true,reportId:report.id});}
    const gatewayOrder=await razorpay().orders.create({amount:price*100,currency:"INR",receipt:`num_${report.id.slice(0,18)}`,notes:{report_id:report.id,product_slug:product.slug}}); const {data:order,error:orderError}=await db.from("orders").insert({report_id:report.id,product_slug:product.slug,amount:price*100,currency:"INR",gateway:"razorpay",gateway_order_id:gatewayOrder.id,status:"created"}).select("id").single(); if(orderError)throw orderError;
    return NextResponse.json({orderId:order.id,razorpayOrderId:gatewayOrder.id,amount:gatewayOrder.amount,currency:gatewayOrder.currency,productName:product.name,keyId:process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID});
  }catch(error){console.error("create order",error);return NextResponse.json({error:"Unable to create order. Confirm server configuration."},{status:500});}
}
