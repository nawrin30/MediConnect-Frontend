"use client";

import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import Brand from "@/components/Brand";
import {api} from "@/lib/api";

export default function MyAppointments(){
  const [items,setItems]=useState<any[]>([]);
  const [payments,setPayments]=useState<any[]>([]);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState("");
  const [role,setRole]=useState("PATIENT");
  const router=useRouter();

  async function load(){
    try{
      const [r,u]=await Promise.all([
        api<any>("/appointments/me"),
        api<any>("/auth/me")
      ]);

      const currentRole=u.user?.role||"PATIENT";
      setItems(r.appointments||[]);
      setRole(currentRole);

      if(currentRole==="PATIENT"){
        try{
          const p:any=await api("/payments/my");
          setPayments(p.payments||[]);
        }catch{
          setPayments([]);
        }
      }
    }catch(e:any){
      setError(e.message);
      router.push("/login");
    }
  }

  useEffect(()=>{load()},[]);

  async function change(id:string,status:string){
    setBusy(id);
    setError("");
    try{
      await api(`/appointments/${id}/status`,{
        method:"PATCH",
        body:JSON.stringify({
          status,
          ...(status==="DECLINED"?{reason:"Doctor unavailable"}:{})
        })
      });
      await load();
    }catch(e:any){
      setError(e.message);
    }finally{
      setBusy("");
    }
  }

  async function payNow(paymentId:string){
    setBusy(paymentId);
    setError("");
    try{
      const result:any=await api(`/payments/${paymentId}/checkout`,{
        method:"POST"
      });
      if(!result.GatewayPageURL) throw new Error("Checkout URL was not returned.");
      window.location.assign(result.GatewayPageURL);
    }catch(e:any){
      setError(e.message||"Could not start payment.");
      setBusy("");
    }
  }

  async function demoPay(paymentId:string){
    setBusy(paymentId);
    setError("");
    try{
      const result:any=await api(`/payments/${paymentId}/demo`,{
        method:"POST"
      });
      if(!result.success || !result.demo){
        throw new Error("Demo payment could not be completed.");
      }
      await load();
    }catch(e:any){
      setError(e.message||"Demo payment failed.");
    }finally{
      setBusy("");
    }
  }

  function paymentFor(appointmentId:string){
    return payments.find(p=>
      String(p.appointment?._id||p.appointment)===String(appointmentId)
    );
  }

  return (
    <main className="container py-7">
      <div className="flex justify-between items-center">
        <Link href="/"><Brand/></Link>
        <Link className="btn btn-outline" href={`/dashboard/${role.toLowerCase()}`}>Dashboard</Link>
      </div>

      <h1 className="text-3xl font-extrabold text-navy mt-10">
        {role==="DOCTOR"?"Appointment Requests":"My Appointments"}
      </h1>
      <p className="muted mt-2">Track appointment requests and their status.</p>

      {error&&<p className="text-red-600 mt-4">{error}</p>}

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {items.map(a=>{
          const payment=role==="PATIENT"?paymentFor(a._id):null;
          const canPay=payment&&
            payment.status!=="PAID"&&
            payment.status!=="REFUNDED"&&
            payment.status!=="DEMO_PAID"&&
            !["CANCELLED","DECLINED","COMPLETED"].includes(a.status);

          return (
            <article key={a._id} className="card p-5">
              <h2 className="font-bold">
                {role==="DOCTOR"
                  ?`Patient: ${a.patient?.name||"Patient"}`
                  :`Dr. ${a.doctor?.name||"Doctor"}`}
              </h2>
              <p className="muted text-sm mt-1">{new Date(a.startsAt).toLocaleString()}</p>
              <p className="mt-3 text-sm">Appointment: <b>{a.status}</b></p>
              {role==="PATIENT"&&
                <p className="text-sm mt-1">
                  Payment: <b>{payment?.status==="DEMO_PAID"?"DEMO PAID":payment?.status||a.paymentStatus||"PENDING"}</b>
                </p>
              }
              {a.reason&&<p className="text-sm muted mt-2">Reason: {a.reason}</p>}

              {canPay&&(
                <div className="mt-4 space-y-2">
                  <button
                    className="btn w-full"
                    disabled={busy===payment._id}
                    onClick={()=>demoPay(payment._id)}
                  >
                    {busy===payment._id?"Processing...":"Complete Demo Payment — No Money Charged"}
                  </button>
                  <button
                    className="btn btn-outline w-full"
                    disabled={busy===payment._id}
                    onClick={()=>payNow(payment._id)}
                  >
                    Open SSLCommerz Sandbox
                  </button>
                  <p className="text-xs text-amber-700">
                    Demo only. No real payment is made or received.
                  </p>
                </div>
              )}

              {role==="PATIENT"&&(a.status==="PENDING"||a.status==="CONFIRMED")&&(
                <button
                  className="btn btn-outline mt-4"
                  disabled={busy===a._id}
                  onClick={()=>change(a._id,"CANCELLED")}
                >
                  {busy===a._id?"Updating...":"Cancel appointment"}
                </button>
              )}

              {role==="DOCTOR"&&a.status==="PENDING"&&(
                <div className="flex gap-2 mt-4">
                  <button className="btn flex-1" disabled={busy===a._id} onClick={()=>change(a._id,"CONFIRMED")}>Confirm</button>
                  <button className="btn btn-outline flex-1" disabled={busy===a._id} onClick={()=>change(a._id,"DECLINED")}>Decline</button>
                </div>
              )}

              {role==="DOCTOR"&&a.status==="CONFIRMED"&&
                <button className="btn mt-4" disabled={busy===a._id} onClick={()=>change(a._id,"COMPLETED")}>Mark completed</button>
              }
            </article>
          );
        })}

        {!items.length&&!error&&
          <p className="muted">
            No appointments yet. {role==="PATIENT"&&
              <Link className="text-royal font-bold" href="/doctors">Find a doctor</Link>}
          </p>
        }
      </div>
    </main>
  );
}
