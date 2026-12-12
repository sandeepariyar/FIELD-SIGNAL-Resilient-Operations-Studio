package fi.signal
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.text.font.FontWeight

class MainActivity: ComponentActivity(){
 override fun onCreate(savedInstanceState:Bundle?){
  super.onCreate(savedInstanceState)
  setContent { Monitor() }
 }
}
val ink=Color(0xff091419)
val panel=Color(0xff14252d)
val mist=Color(0xffb3c5ca)
@Composable fun Monitor(){
 var i by rememberSaveable { mutableIntStateOf(0) }
 var step by rememberSaveable { mutableIntStateOf(0) }
 val r=Reading(i,step)
 val tint=Color(r.color)
 MaterialTheme(colorScheme=darkColorScheme(primary=tint,background=ink,onPrimary=ink)){
 Column(Modifier.fillMaxSize().background(ink).safeDrawingPadding().verticalScroll(rememberScrollState()).padding(24.dp),verticalArrangement=Arrangement.spacedBy(16.dp)){
 Text("FIELD  /  SIGNAL     +     OULU",color=tint,letterSpacing=2.sp,fontWeight=FontWeight.Bold)
 Text("Environment",fontSize=32.sp,color=Color.White)
 Text("Simulated stations    /    "+r.phase.time,color=mist)
 Row(Modifier.horizontalScroll(rememberScrollState()),horizontalArrangement=Arrangement.spacedBy(8.dp)){
 sites.forEachIndexed {j,s->FilterChip(selected=j==i,onClick={i=j},label={Text(s.name)},modifier=Modifier.heightIn(min=48.dp))}
 }
 Column(Modifier.fillMaxWidth().background(panel,RoundedCornerShape(24.dp)).padding(24.dp).semantics(mergeDescendants=true){liveRegion=LiveRegionMode.Polite},verticalArrangement=Arrangement.spacedBy(10.dp)){
 Text(r.site.name+"   /   "+r.site.metric,color=mist)
 Text(r.value,fontSize=58.sp,lineHeight=65.sp,color=Color.White,fontWeight=FontWeight.Bold)
 Text(r.phase.label+"    ·    "+r.phase.age,color=tint,fontSize=18.sp)
 val data=r.history
 Canvas(Modifier.fillMaxWidth().height(104.dp).semantics{contentDescription="Recent samples "+data.joinToString()+r.site.unit}){
 val dx=size.width/8
 for(k in 0..4)drawLine(mist.copy(alpha=.15f),Offset(0f,k*size.height/4),Offset(size.width,k*size.height/4))
 fun p(k:Int)=Offset(k*dx,size.height*(.9f-.8f*(data[k]-data.min())/(data.max()-data.min()).coerceAtLeast(1)))
 for(k in 1 until data.size)drawLine(tint,p(k-1),p(k),3.dp.toPx())
 drawCircle(tint,6.dp.toPx(),p(data.lastIndex))
 }
 Text("Sample history    /    Last reading "+r.sample,color=mist)
 }
 Button(onClick={step=r.advance().step},modifier=Modifier.fillMaxWidth().heightIn(min=56.dp)){ Text(r.phase.next,fontSize=17.sp) }
 Text("A restored connection still needs a new sample. The previous reading stays dated until it arrives.",color=mist)
 }
 }
}
