"use client";
import {useEffect,useMemo,useState} from "react";
import {useParams,useRouter} from "next/navigation";
import Link from "next/link";
import Brand from "@/components/Brand";
import {api} from "@/lib/api";
import {CalendarDays,Clock,MapPin,ArrowLeft} from "lucide-react";
const days=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
export default function BookAppointment(){
 const {doctorId}=useParams<{doctorId:string}>(); const router=useRouter();
 const [doctor,setDoctor]=useState<any>(null),[availability,setAvailability]=useState<any[]>([]),[date,setDate]=useState(""),[time,setTime]=useState(""),[reason,setReason]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false),[success,setSuccess]=useState(false);
 useEffect(()=>{api<any>(`/doctors/${doctorId}`).then(r=>{setDoctor(r.doctor);setAvailability(r.availability||[])}).catch(e=>setError(e.message));},[doctorId]);
 const daySlots=useMemo(()=>{if(!date)return [];const weekday=new Date(`${date}T12:00:00`).getDay();return availability.filter(x=>x.weekday===weekday&&x.active).sort((a,b)=>a.startTime.localeCompare(b.startTime));},[date,availability]);
 const times=useMemo(()=>{const out:string[]=[];for(const slot of daySlots){const [sh,sm]=slot.startTime.split(":").map(Number),[eh,em]=slot.endTime.split(":").map(Number);let t=sh*60+sm,end=eh*60+em;const step=Math.max(15,Number(slot.slotMinutes)||30);while(t+30<=end){out.push(`${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`);t+=step;}}return out;},[daySlots]);
 useEffect(()=>{setTime("")},[date]);
 async function submit(e:React.FormEvent){e.preventDefault();setError("");setBusy(true);try{if(!date||!time)throw new Error("Please choose an available date and time.");const startsAt=new Date(`${date}T${time}:00`).toISOString();
const booking:any=await api("/appointments",{method:"POST",body:JSON.stringify({doctorId:doctor.user._id,startsAt,reason})});
setSuccess(true);
try {
  if(!booking.payment?._id) throw new Error("Payment record was not created. Please check My Appointments.");
  const checkout:any=await api(`/payments/${booking.payment._id}/checkout`,{method:"POST"});
  if(!checkout.GatewayPageURL) throw new Error("Checkout URL was not returned.");
  window.location.assign(checkout.GatewayPageURL);
} catch(paymentError:any) {
  setError(paymentError.message || "Appointment booked. Payment is still pending.");
}}catch(e:any){setError(e.message)}finally{setBusy(false)}}
 return <main className="container py-7"><div className="flex justify-between items-center"><Link href="/doctors"><Brand/></Link><Link href="/doctors" className="btn btn-outline"><ArrowLeft size={17}/> Back to doctors</Link></div>
 <div className="max-w-2xl mx-auto mt-10 card p-6 sm:p-8">{!doctor?<p className="muted">{error||"Loading doctor details..."}</p>:success?<div className="text-center py-8"><div className="text-emerald-600 text-4xl">✓</div><h1 className="text-2xl font-extrabold text-navy mt-3">Appointment request submitted</h1><p className="muted mt-2">Your request has been sent to Dr. {doctor.user?.name}. Complete payment to allow the doctor to confirm your appointment.</p>{error&&<p className="text-amber-700 text-sm mt-3">{error}</p>}<button className="btn mt-6" onClick={()=>router.push("/appointments")}>View My Appointments / Pay Now</button></div>:<><p className="text-royal font-bold text-sm">BOOK AN APPOINTMENT</p><h1 className="text-3xl font-extrabold text-navy mt-2">Dr. {doctor.user?.name}</h1><p className="text-royal font-semibold mt-1">{doctor.specialization}</p><p className="muted text-sm mt-2">{doctor.qualification||"Medical professional"} · {doctor.experienceYears||0} years experience</p><p className="flex items-center gap-2 text-sm mt-3"><MapPin size={16}/>{[doctor.chamberName,doctor.chamberAddress,doctor.district].filter(Boolean).join(", ")||"Chamber details not added"}</p><p className="font-bold mt-2">Consultation fee: ৳{doctor.fee||0}</p><form onSubmit={submit} className="space-y-4 mt-6"><label className="block text-sm font-semibold"><span className="flex items-center gap-2 mb-2"><CalendarDays size={17}/> Appointment date</span><input className="field" type="date" required min={new Date().toLocaleDateString("en-CA")} value={date} onChange={e=>setDate(e.target.value)}/></label>{date&&<div><p className="text-sm font-semibold flex items-center gap-2 mb-2"><Clock size={17}/> Available time</p>{times.length?<div className="grid grid-cols-3 sm:grid-cols-4 gap-2">{times.map(t=><button type="button" key={t} onClick={()=>setTime(t)} className={`rounded-xl border p-3 text-sm font-semibold ${time===t?"bg-blue-600 text-white border-blue-600":"bg-white hover:border-blue-500"}`}>{t}</button>)}</div>:<p className="text-sm text-red-600">{daySlots.length?"No bookable slots on this date.":`${days[new Date(`${date}T12:00:00`).getDay()]} is a chamber closed day.`}</p>}</div>}<label className="block text-sm font-semibold">Reason for visit (optional)<textarea className="field mt-2" rows={3} maxLength={1000} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Briefly describe why you need an appointment"/></label>{error&&<p className="text-sm text-red-600">{error}</p>}<button className="btn w-full" disabled={busy||!date||!time}>{busy?"Submitting...":"Request Appointment"}</button></form></>}</div></main>
}
