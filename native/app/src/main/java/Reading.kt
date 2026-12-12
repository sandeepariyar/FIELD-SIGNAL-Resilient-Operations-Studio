package fi.signal
data class Site(val name:String,val metric:String,val values:List<Int>,val unit:String)
val sites=listOf(
 Site("Hietasaari","Humidity",listOf(62,65,63,68,67,70,65,68,64),"%"),
 Site("Nallikari","Air temperature",listOf(7,8,7,9,10,9,11,12,11),"°C"),
 Site("Ainola","Soil moisture",listOf(39,40,43,41,38,40,37,36,35),"%"))
enum class Phase(val label:String,val time:String,val age:String,val next:String){
 Live("Live","12:24","Just now","Disconnect"),
 Stale("Offline","12:30","6 min old","Reconnect"),
 Waiting("Connected","12:31","7 min old · awaiting sample","Receive sample"),
 Fresh("Live","12:32","New sample","Reset replay")
}
data class Reading(val index:Int=0,val step:Int=0){
 val site get()=sites[index]
 val phase get()=Phase.entries[step]
 val history get()=site.values.take(if(step==3)9 else 8)
 val value get()=history.last().toString()+site.unit
 val sample get()=if(step==3)"12:32" else "12:24"
 val color get()=if(step in 1..2)0xFFFCBD70 else 0xFFC1FA72
 fun advance()=copy(step=(step+1)%4)
}
