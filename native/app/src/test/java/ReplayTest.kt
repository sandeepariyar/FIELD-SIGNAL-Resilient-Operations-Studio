package fi.signal
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.graphics.asAndroidBitmap
import org.junit.*
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.*
import android.graphics.Bitmap
import java.io.File
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk=[34],qualifiers="w980dp-h760dp-land-mdpi")
class ReplayTest {
 @get:Rule val ui=createAndroidComposeRule<MainActivity>()
 @Test fun replay(){
  ui.waitForIdle()
  sites.forEachIndexed {j,site->
   ui.onNodeWithText(site.name).performClick()
   for(k in 0..3){
    val r=Reading(j,k)
    ui.onNodeWithText(r.value,useUnmergedTree=true).assertIsDisplayed()
    ui.onNodeWithText(r.phase.label+"    ·    "+r.phase.age,useUnmergedTree=true).assertIsDisplayed()
    if(j==0)File(System.getProperty("frames"),"android$k.png").outputStream().use{
      val view=ui.activity.window.decorView
      val frame=Bitmap.createBitmap(view.width,view.height,Bitmap.Config.ARGB_8888)
      ui.runOnIdle{view.draw(android.graphics.Canvas(frame))}
      frame.compress(Bitmap.CompressFormat.PNG,100,it)
    }
    ui.onNodeWithText(r.phase.next).performScrollTo().performClick()
   }
  }
 }
}

