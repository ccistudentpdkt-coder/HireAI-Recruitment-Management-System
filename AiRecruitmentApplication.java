
package AI_recruitment_system;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = {"AI_recruitment_system", "config"})
public class AiRecruitmentApplication {

    public static void main(String[] args) {
        SpringApplication.run(
            AiRecruitmentApplication.class, args);
    }
}

