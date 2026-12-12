package fi.signal
import java.awt.*
import java.awt.image.BufferedImage
import javax.swing.*
import javax.imageio.ImageIO
import java.io.File

class Dashboard: JPanel(BorderLayout(20,20)) {
 val ink=Color(9,20,25)
 val panel=Color(20,37,45)
 val mist=Color(179,197,202)
 var r=Reading()
 val nav=JPanel(GridLayout(5,1,0,10))
 val next=JButton()
 val chart=object:JComponent(){
 override fun paintComponent(graphics:Graphics){
 val g=graphics as Graphics2D
 g.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON)
 g.color=panel
 g.fillRoundRect(0,0,width,height,32,32)
 val tint=Color(r.color.toInt())
 fun label(text:String,x:Int,y:Int,size:Int,col:Color){
  g.font=Font("SansSerif",Font.BOLD,size)
  g.color=col
  g.drawString(text,x,y)
 }
 label(r.site.name+"   /   "+r.site.metric,32,42,18,mist)
 label(r.phase.time,width-96,42,18,mist)
 label(r.value,30,119,68,Color.WHITE)
 label(r.phase.label+"    ·    "+r.phase.age,32,158,18,tint)
 val data=r.history
 val span=(data.max()-data.min()).coerceAtLeast(1)
 for(i in 0..4){
  g.color=Color(45,65,72)
  val y=193+(height-260)*i/4
  g.drawLine(32,y,width-32,y)
 }
 fun x(i:Int)=32+i*(width-64)/8
 fun y(i:Int)=height-78-(data[i]-data.min())*(height-280)/span
 g.color=tint
 g.stroke=BasicStroke(4f,BasicStroke.CAP_ROUND,BasicStroke.JOIN_ROUND)
 for(i in 1 until data.size)g.drawLine(x(i-1),y(i-1),x(i),y(i))
 g.fillOval(x(data.lastIndex)-7,y(data.lastIndex)-7,14,14)
 label("Sample history    /    Last reading "+r.sample,32,height-27,15,mist)
 }
 }
 val buttons=sites.mapIndexed {i,s-> JButton(s.name).apply{addActionListener{r=r.copy(index=i);refresh()}}}
 fun refresh(){
 val tint=Color(r.color.toInt())
 next.text=r.phase.next
 next.background=tint
 buttons.forEachIndexed{i,b->b.background=if(i==r.index) Color(41,63,70) else panel;b.foreground=if(i==r.index)tint else mist}
 chart.accessibleContext?.accessibleName=r.site.name+" "+r.value+" "+r.phase.age
 repaint()
 }
 init{
 background=ink
 border=BorderFactory.createEmptyBorder(28,32,28,32)
 preferredSize=Dimension(960,590)
 add(JLabel("FIELD   /   SIGNAL      +      OULU                                        ENVIRONMENT     /     SIMULATION").apply{foreground=mist;font=Font("Monospaced",1,16)},BorderLayout.NORTH)
 nav.isOpaque=false
 nav.preferredSize=Dimension(190,400)
 nav.add(JLabel("STATIONS    /    03").apply{foreground=mist})
 for(b in buttons+next){b.font=Font("SansSerif",1,17);b.border=BorderFactory.createEmptyBorder(8,10,8,10);b.foreground=ink;nav.add(b)}
 next.addActionListener{r=r.advance();refresh()}
 add(nav,BorderLayout.WEST);add(chart,BorderLayout.CENTER)
 add(JLabel("A restored connection still needs a new sample. The previous reading stays dated until it arrives.").apply{foreground=mist;font=Font("SansSerif",0,16)},BorderLayout.SOUTH)
 refresh()
 }
}
fun main(args:Array<String>){
 SwingUtilities.invokeAndWait{
 val d=Dashboard()
 if(args.contains("--test")){
 d.size=d.preferredSize;d.doLayout();d.nav.doLayout()
 for(i in 0..2){
 d.buttons[i].doClick(0)
 val old=d.r.value
 for(k in 0..3){
 check(d.r.index==i && d.r.step==k && (d.r.value==old)==(k!=3))
 if(i==0){
 val frame=BufferedImage(d.width,d.height,BufferedImage.TYPE_INT_RGB)
 val g=frame.createGraphics();d.printAll(g);g.dispose()
 ImageIO.write(frame,"png",File("public/desk$k.png"))
 }
 d.next.doClick(0)
 }
 check(d.r.step==0)
 }
 println("12 transitions passed")
 }else JFrame("Field Signal").apply{defaultCloseOperation=JFrame.EXIT_ON_CLOSE;contentPane=d;pack();minimumSize=Dimension(820,525);setLocationRelativeTo(null);isVisible=true}
 }
}
